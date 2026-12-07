import { NextResponse } from "next/server";
import {
  getGeminiModel,
  isGeminiConfigured,
  safeParseJson,
} from "@/lib/ai/gemini";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

interface MatchResult {
  match_score: number;
  matching_skills: string[];
  missing_skills: string[];
  improvement_tips: string[];
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function heuristicMatch(cvText: string, jobDescription: string): MatchResult {
  const cvLower = cvText.toLowerCase();
  const jdWords =
    jobDescription.match(
      /\b[A-Z][a-zA-Z0-9+/&-]{2,}(?:\s+[A-Z][a-zA-Z0-9+/&-]{2,})?\b/g
    ) || [];
  const stopwords = new Set([
    "kami", "yang", "untuk", "dengan", "atau", "dan", "dalam", "pada", "dari",
    "kualifikasi", "tanggung", "jawab", "persyaratan", "posisi", "perusahaan",
    "requirements", "responsibilities", "experience", "about", "team",
  ]);
  const candidates = Array.from(
    new Set(
      jdWords
        .map((w) => w.trim())
        .filter((w) => w.length >= 3 && !stopwords.has(w.toLowerCase()))
    )
  ).slice(0, 12);

  const matching = candidates.filter((kw) => cvLower.includes(kw.toLowerCase()));
  const missing = candidates.filter((kw) => !cvLower.includes(kw.toLowerCase()));
  const ratio = candidates.length > 0 ? matching.length / candidates.length : 0.65;
  const score = Math.min(96, Math.max(40, Math.round(ratio * 75 + 20)));

  return {
    match_score: score,
    matching_skills: matching.slice(0, 8),
    missing_skills: missing.slice(0, 8),
    improvement_tips: [
      missing.length > 0
        ? `Tambahkan kata kunci penting dari lowongan seperti ${missing.slice(0, 3).join(", ")} ke dalam bagian pengalaman atau keahlian CV.`
        : "Sorot pencapaian paling relevan dengan posisi target di bagian paling atas CV.",
      "Gunakan angka/metrik terukur (persentase, nominal, atau skala proyek) pada setiap poin pengalaman kerja.",
      "Sesuaikan ringkasan profil di paragraf pembuka agar langsung mencerminkan kebutuhan utama lowongan.",
    ],
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const cvText = String(body.cvText || "").trim();
    const jobDescription = String(body.jobDescription || "").trim();
    const applicationId = body.applicationId ? String(body.applicationId) : null;
    const position = String(body.position || "").trim();
    const companyName = String(body.companyName || "").trim();

    if (!cvText || !jobDescription) {
      return NextResponse.json(
        { error: "Teks CV dan Deskripsi Lowongan wajib diisi." },
        { status: 400 }
      );
    }

    let result: MatchResult | null = null;
    let aiPowered = false;

    if (isGeminiConfigured()) {
      try {
        const model = getGeminiModel(true);
        const prompt = `Anda adalah HR & Career Coach profesional untuk berbagai industri.
Bandingkan CV kandidat dengan Deskripsi Lowongan berikut (posisi: ${position || "Tidak disebutkan"}, perusahaan: ${companyName || "Tidak disebutkan"}).

Kembalikan HANYA JSON valid dengan struktur persis berikut:
{
  "match_score": <angka integer 0-100>,
  "matching_skills": ["daftar skill/pengalaman di CV yang sesuai lowongan (maks 8 item)"],
  "missing_skills": ["daftar kata kunci/skill penting di lowongan yang belum ada di CV (maks 8 item)"],
  "improvement_tips": [
    "Saran konkret 1 dalam Bahasa Indonesia",
    "Saran konkret 2 dalam Bahasa Indonesia",
    "Saran konkret 3 dalam Bahasa Indonesia"
  ]
}

CV KANDIDAT:
${cvText.slice(0, 10000)}

DESKRIPSI LOWONGAN:
${jobDescription.slice(0, 6000)}`;

        const aiResponse = await model.generateContent(prompt);
        const parsed = safeParseJson<MatchResult>(aiResponse.response.text());

        if (
          parsed &&
          typeof parsed.match_score === "number" &&
          Array.isArray(parsed.matching_skills) &&
          Array.isArray(parsed.missing_skills) &&
          Array.isArray(parsed.improvement_tips)
        ) {
          result = {
            match_score: Math.max(0, Math.min(100, Math.round(parsed.match_score))),
            matching_skills: parsed.matching_skills.slice(0, 10),
            missing_skills: parsed.missing_skills.slice(0, 10),
            improvement_tips: parsed.improvement_tips.slice(0, 3),
          };
          aiPowered = true;
        }
      } catch (aiErr) {
        console.error("Gemini match error, falling back:", aiErr);
      }
    }

    if (!result) {
      result = heuristicMatch(cvText, jobDescription);
    }

    // Persist score & AI feedback to Supabase applications table if applicationId is a valid UUID
    let savedToApplication = false;
    if (
      applicationId &&
      UUID_REGEX.test(applicationId) &&
      isSupabaseConfigured()
    ) {
      try {
        const supabase = await createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          const feedbackSummary = result.improvement_tips.join(" • ");
          const { error: updateErr } = await supabase
            .from("applications")
            .update({
              match_score: result.match_score,
              job_description: jobDescription,
              ai_feedback: feedbackSummary,
            })
            .eq("id", applicationId)
            .eq("user_id", user.id);

          if (!updateErr) {
            savedToApplication = true;
          }
        }
      } catch {
        // Non-blocking persistence error
      }
    }

    return NextResponse.json({
      ...result,
      aiPowered,
      savedToApplication,
    });
  } catch (err) {
    console.error("Error in /api/ai/match:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menganalisis kecocokan CV." },
      { status: 500 }
    );
  }
}
