import { NextResponse } from "next/server";
import {
  getGeminiModel,
  isGeminiConfigured,
  safeParseJson,
} from "@/lib/ai/gemini";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export interface RoleRecommendation {
  keyword: string;
  category: string;
  reason: string;
}

interface SearchProfileResult {
  recommendations: RoleRecommendation[];
  keySkills: string[];
  suggestedLocation: string;
}

function fallbackProfile(
  targetRole: string,
  skills: string[]
): SearchProfileResult {
  const mainRole = targetRole.trim() || "Business Operations Specialist";
  return {
    recommendations: [
      {
        keyword: mainRole,
        category: "Peran Utama",
        reason: "Paling selaras dengan fokus pengalaman dan profil CV Anda.",
      },
      {
        keyword: mainRole.toLowerCase().includes("marketing")
          ? "Growth & Campaign Specialist"
          : "Project Coordinator",
        category: "Peran Alternatif",
        reason: "Memanfaatkan keahlian lintas fungsi yang sudah Anda miliki.",
      },
      {
        keyword: `${mainRole} Remote`,
        category: "Remote / Fleksibel",
        reason: "Opsi kerja jarak jauh atau fleksibel untuk memperluas peluang.",
      },
    ],
    keySkills:
      skills.length > 0
        ? skills.slice(0, 8)
        : ["Project Management", "Data Analysis", "Communication", "Leadership"],
    suggestedLocation: "Indonesia",
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    let cvText = String(body.cvText || "").trim();
    let fallbackSkills: string[] = Array.isArray(body.skills) ? body.skills : [];
    let targetRole = String(body.targetRole || "").trim();

    // Try reading from Supabase profiles if cvText is empty and user is authenticated
    if (!cvText && isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          const { data: profileRow } = await supabase
            .from("profiles")
            .select("cv_text, extracted_skills, target_role")
            .eq("user_id", user.id)
            .maybeSingle();

          if (profileRow) {
            cvText = profileRow.cv_text || "";
            if (Array.isArray(profileRow.extracted_skills)) {
              fallbackSkills = profileRow.extracted_skills;
            }
            if (profileRow.target_role) {
              targetRole = profileRow.target_role;
            }
          }
        }
      } catch {
        // Fallback smoothly
      }
    }

    if (!cvText) {
      return NextResponse.json({
        ...fallbackProfile(targetRole, fallbackSkills),
        hasCv: false,
        aiPowered: false,
      });
    }

    if (isGeminiConfigured()) {
      try {
        const model = getGeminiModel(true);
        const prompt = `Analisis teks CV kandidat berikut (bisa dari bidang/profesi apa saja) untuk menyusun profil pencarian lowongan LinkedIn yang efektif.

Kembalikan HANYA JSON valid dengan format persis berikut:
{
  "recommendations": [
    {
      "keyword": "Nama posisi utama paling sesuai (ringkas, siap dipakai mencari di LinkedIn)",
      "category": "Peran Utama",
      "reason": "Alasan singkat 1 kalimat dalam Bahasa Indonesia"
    },
    {
      "keyword": "Nama posisi alternatif yang relevan dengan skill kandidat",
      "category": "Peran Alternatif",
      "reason": "Alasan singkat 1 kalimat dalam Bahasa Indonesia"
    },
    {
      "keyword": "Nama posisi entry-level / remote / fleksibel yang cocok",
      "category": "Remote / Alternatif",
      "reason": "Alasan singkat 1 kalimat dalam Bahasa Indonesia"
    }
  ],
  "keySkills": ["Maksimal 8 skill utama paling menjual dari CV"],
  "suggestedLocation": "Kota/negara dari CV (contoh: Jakarta, Indonesia atau Indonesia jika tidak disebut)"
}

TEKS CV:
${cvText.slice(0, 9000)}`;

        const res = await model.generateContent(prompt);
        const parsed = safeParseJson<SearchProfileResult>(res.response.text());

        if (
          parsed &&
          Array.isArray(parsed.recommendations) &&
          parsed.recommendations.length > 0
        ) {
          return NextResponse.json({
            recommendations: parsed.recommendations.slice(0, 3),
            keySkills: Array.isArray(parsed.keySkills)
              ? parsed.keySkills.slice(0, 8)
              : fallbackSkills.slice(0, 8),
            suggestedLocation: parsed.suggestedLocation?.trim() || "Indonesia",
            hasCv: true,
            aiPowered: true,
          });
        }
      } catch (err) {
        console.error("Gemini /api/jobs/profile error:", err);
      }
    }

    return NextResponse.json({
      ...fallbackProfile(targetRole, fallbackSkills),
      hasCv: true,
      aiPowered: false,
    });
  } catch (err) {
    console.error("Error in /api/jobs/profile:", err);
    return NextResponse.json(
      { error: "Gagal memproses profil pencarian dari CV." },
      { status: 500 }
    );
  }
}
