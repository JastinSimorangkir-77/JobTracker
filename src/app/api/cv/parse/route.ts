import { NextResponse } from "next/server";
import { PDFParse } from "pdf-parse";
import {
  getGeminiModel,
  isGeminiConfigured,
  safeParseJson,
} from "@/lib/ai/gemini";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

function extractFallbackSkills(text: string): string[] {
  const commonSkills = [
    "Project Management",
    "Data Analysis",
    "Microsoft Excel",
    "Public Speaking",
    "Leadership",
    "Negotiation",
    "Communication",
    "Budgeting",
    "CRM",
    "Copywriting",
    "Digital Marketing",
    "SEO",
    "Social Media",
    "Financial Modeling",
    "Accounting",
    "Recruitment",
    "Operations",
    "Supply Chain",
    "Sales",
    "Customer Service",
    "Figma",
    "UI/UX",
    "SQL",
    "Python",
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
  ];
  const lower = text.toLowerCase();
  const found = commonSkills.filter((s) => lower.includes(s.toLowerCase()));
  return found.slice(0, 12);
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "File CV tidak ditemukan." },
        { status: 400 }
      );
    }

    const fileName = file.name;
    const isPdf =
      file.type === "application/pdf" ||
      fileName.toLowerCase().endsWith(".pdf");
    const isText =
      file.type.startsWith("text/") ||
      fileName.toLowerCase().endsWith(".txt") ||
      fileName.toLowerCase().endsWith(".md");

    if (!isPdf && !isText) {
      return NextResponse.json(
        { error: "Format file harus berupa PDF (.pdf), TXT, atau MD." },
        { status: 400 }
      );
    }

    let extractedText = "";
    if (isPdf) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const parser = new PDFParse({ data: buffer });
      try {
        const result = await parser.getText();
        extractedText = (result.text || "").trim();
      } finally {
        await parser.destroy();
      }
    } else {
      extractedText = (await file.text()).trim();
    }

    if (!extractedText) {
      return NextResponse.json(
        {
          error:
            "Teks tidak dapat dibaca dari file PDF ini (kemungkinan PDF berupa hasil scan gambar). Gunakan PDF berbasis teks.",
        },
        { status: 422 }
      );
    }

    // Extract skills using Gemini (or fallback if API key is not configured)
    let extractedSkills: string[] = [];
    let aiPowered = false;

    if (isGeminiConfigured()) {
      try {
        const model = getGeminiModel(true);
        const prompt = `Analisis teks CV berikut (dari profesi/industri apa saja) dan ekstrak daftar skill/keahlian inti yang dimiliki kandidat (maksimal 12 skill singkat, jelas, lintas industri).
Kembalikan HANYA JSON valid dengan format:
{"skills": ["Skill 1", "Skill 2"]}

TEKS CV:
${extractedText.slice(0, 12000)}`;

        const result = await model.generateContent(prompt);
        const parsed = safeParseJson<{ skills?: string[] }>(
          result.response.text()
        );
        if (Array.isArray(parsed?.skills) && parsed.skills.length > 0) {
          extractedSkills = parsed.skills
            .map((s) => String(s).trim())
            .filter(Boolean)
            .slice(0, 14);
          aiPowered = true;
        }
      } catch {
        extractedSkills = extractFallbackSkills(extractedText);
      }
    } else {
      extractedSkills = extractFallbackSkills(extractedText);
    }

    // Save cv_text and extracted_skills to Supabase profiles table if user is logged in
    let savedToSupabase = false;
    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          const { error: upsertError } = await supabase
            .from("profiles")
            .upsert(
              {
                user_id: user.id,
                cv_text: extractedText,
                extracted_skills: extractedSkills,
              },
              { onConflict: "user_id" }
            );
          if (!upsertError) {
            savedToSupabase = true;
          }
        }
      } catch {
        // Ignore Supabase error so user still receives parsed CV text
      }
    }

    return NextResponse.json({
      fileName,
      cvText: extractedText,
      extractedSkills,
      savedToSupabase,
      aiPowered,
    });
  } catch (err) {
    console.error("Error parsing CV:", err);
    return NextResponse.json(
      { error: "Gagal memproses file CV. Pastikan file PDF valid dan tidak terkunci." },
      { status: 500 }
    );
  }
}
