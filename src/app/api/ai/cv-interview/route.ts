import { NextResponse } from "next/server";
import {
  getGeminiModel,
  isGeminiConfigured,
  safeParseJson,
} from "@/lib/ai/gemini";
import { CVBuilderData } from "@/types/cv-builder";

interface EvaluateResponse {
  needsFollowUp: boolean;
  aiFeedback: string;
  followUpQuestion: string | null;
}

function fallbackEvaluate(
  stepId: string,
  answer: string
): EvaluateResponse {
  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;
  if (stepId === "skills" && wordCount < 5) {
    return {
      needsFollowUp: true,
      aiFeedback: "Keahlian awal sudah bagus!",
      followUpQuestion:
        "Bisa sebutkan 2–3 tools, software, atau contoh penerapan dari keahlian tersebut agar lebih kuat di mata HRD?",
    };
  }
  if (stepId === "experience" && wordCount < 14) {
    return {
      needsFollowUp: true,
      aiFeedback: "Pengalaman ini sangat relevan untuk CV Anda.",
      followUpQuestion:
        "Apakah ada proyek spesifik, tanggung jawab utama, atau hasil/dampak terukur (misal jumlah klien, persentase peningkatan, atau target yang tercapai)?",
    };
  }
  return {
    needsFollowUp: false,
    aiFeedback: "Jawaban sudah jelas dan informatif.",
    followUpQuestion: null,
  };
}

function fallbackAssemble(
  answers: Record<string, string>,
  language: "id" | "en"
): CVBuilderData {
  const role = (answers.role || "").trim() || "Profesional";
  const rawContact = answers.contact || "";
  const emailMatch = rawContact.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = rawContact.match(/(?:\+62|62|08)[0-9\s-]{8,15}/);
  const firstLine = rawContact.split(/[,\n|]/)[0]?.trim() || "Kandidat";

  const skillItems = (answers.skills || "")
    .split(/[,\n;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const summary =
    language === "en"
      ? `Motivated ${role} with strong capabilities in ${skillItems.slice(0, 4).join(", ") || "problem solving and teamwork"}. Ready to contribute measurable value and collaborate effectively across teams.`
      : `${role} yang berorientasi pada hasil dengan keahlian di bidang ${skillItems.slice(0, 4).join(", ") || "komunikasi dan kerja tim"}. Siap berkontribusi secara profesional dan terukur untuk mendukung target perusahaan.`;

  return {
    personal: {
      fullName: firstLine.includes("@") ? "Nama Lengkap" : firstLine,
      targetRole: role,
      email: emailMatch ? emailMatch[0] : "",
      phone: phoneMatch ? phoneMatch[0].trim() : "",
      city: "",
      linkedin: "",
      portfolio: "",
    },
    summary,
    experiences: answers.experience?.trim()
      ? [
          {
            id: "exp-ai-1",
            company: "Pengalaman / Proyek",
            role,
            period: "",
            description: answers.experience
              .split(/\n+/)
              .map((l) => `- ${l.replace(/^[-•*\s]+/, "").trim()}`)
              .join("\n"),
          },
        ]
      : [],
    educations: answers.education?.trim()
      ? [
          {
            id: "edu-ai-1",
            institution: answers.education.trim(),
            major: "",
            graduationYear: "",
            achievement: "",
          },
        ]
      : [],
    hardSkills: skillItems.slice(0, 8),
    softSkills: [],
    certifications: answers.certifications?.trim()
      ? [
          {
            id: "cert-ai-1",
            name: answers.certifications.trim(),
            issuer: "",
            year: "",
          },
        ]
      : [],
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = body.action as "evaluate_answer" | "assemble_cv";

    if (action === "evaluate_answer") {
      const stepId = String(body.stepId || "");
      const question = String(body.question || "");
      const answer = String(body.answer || "").trim();
      const targetRole = String(body.targetRole || "").trim();

      if (!answer) {
        return NextResponse.json({
          needsFollowUp: false,
          aiFeedback: "",
          followUpQuestion: null,
        });
      }

      if (isGeminiConfigured()) {
        try {
          const model = getGeminiModel(true);
          const prompt = `Anda adalah AI Career Coach yang sedang mewawancarai pencari kerja untuk membangun CV ATS-friendly yang kuat.
Langkah saat ini: ${stepId}
Posisi target: ${targetRole || "Belum disebutkan"}
Pertanyaan: ${question}
Jawaban pengguna: "${answer}"

Tugas:
- Evaluasi apakah jawaban pengguna sudah cukup spesifik untuk ditulis di CV, atau masih terlalu singkat/umum sehingga butuh 1 pertanyaan lanjutan/penguat (misalnya menanyakan contoh proyek, tools, atau hasil/dampak terukur).
- Khusus untuk langkah "contact", "education", atau "certifications", jangan tanyakan follow-up kecuali benar-benar kosong/tidak jelas (biasanya needsFollowUp: false).
- Untuk langkah "skills" atau "experience", jika jawaban masih sangat umum atau singkat (< 10 kata), berikan 1 pertanyaan lanjutan yang ramah dan konkret.

Kembalikan HANYA JSON valid:
{
  "needsFollowUp": true atau false,
  "aiFeedback": "Respon singkat hangat 1 kalimat dalam Bahasa Indonesia",
  "followUpQuestion": "1 pertanyaan lanjutan singkat dalam Bahasa Indonesia jika needsFollowUp true, atau null jika false"
}`;

          const res = await model.generateContent(prompt);
          const parsed = safeParseJson<EvaluateResponse>(res.response.text());
          if (parsed && typeof parsed.needsFollowUp === "boolean") {
            return NextResponse.json({
              needsFollowUp: parsed.needsFollowUp,
              aiFeedback: parsed.aiFeedback || "Terima kasih atas jawabannya!",
              followUpQuestion: parsed.needsFollowUp
                ? parsed.followUpQuestion || null
                : null,
              aiPowered: true,
            });
          }
        } catch (err) {
          console.error("Gemini evaluate_answer error:", err);
        }
      }

      return NextResponse.json({
        ...fallbackEvaluate(stepId, answer),
        aiPowered: false,
      });
    }

    if (action === "assemble_cv") {
      const answers = (body.answers || {}) as Record<string, string>;
      const language: "id" | "en" = body.language === "en" ? "en" : "id";

      if (isGeminiConfigured()) {
        try {
          const model = getGeminiModel(true);
          const langLabel =
            language === "en"
              ? "English (professional, ATS-friendly)"
              : "Bahasa Indonesia (profesional, ATS-friendly)";

          const prompt = `Anda adalah penulis CV ATS-friendly profesional untuk semua bidang/industri.
Rakit seluruh jawaban wawancara pengguna berikut menjadi struktur data CV lengkap yang rapi, kuat, dan profesional dalam bahasa: ${langLabel}.

JAWABAN WAWANCARA:
1. Profesi / Posisi Target: ${answers.role || "(tidak diisi)"}
2. Hard Skill & Soft Skill: ${answers.skills || "(tidak diisi)"}
3. Pengalaman Kerja / Magang / Organisasi / Proyek: ${answers.experience || "(tidak diisi)"}
4. Pendidikan Terakhir: ${answers.education || "(tidak diisi)"}
5. Sertifikasi / Pelatihan / Prestasi: ${answers.certifications || "(tidak diisi)"}
6. Informasi Kontak & Profil: ${answers.contact || "(tidak diisi)"}

ATURAN PENTING:
- Buat "summary" (Ringkasan Profesional) 3-4 kalimat yang kuat dan meyakinkan sesuai profesi target & pengalaman pengguna.
- Untuk "experiences", ubah cerita pengalaman menjadi poin-poin dengan kata kerja aktif (diawali "- " tiap baris di field "description"). Jika pengguna tidak punya pengalaman, kembalikan array kosong [].
- Kelompokkan skill ke dalam "hardSkills" dan "softSkills".
- Ekstrak nama lengkap, email, nomor HP, kota, linkedin, dan portofolio dari jawaban kontak (isi string kosong "" jika tidak disebutkan).
- Jika pendidikan atau sertifikasi kosong / dilewati, kembalikan array kosong [].
- Jangan mengarang perusahaan atau gelar fiktif yang tidak disebut pengguna.

Kembalikan HANYA JSON valid dengan struktur persis ini:
{
  "personal": {
    "fullName": "",
    "targetRole": "",
    "email": "",
    "phone": "",
    "city": "",
    "linkedin": "",
    "portfolio": ""
  },
  "summary": "",
  "experiences": [
    {
      "id": "exp-1",
      "company": "",
      "role": "",
      "period": "",
      "description": "- Poin 1\\n- Poin 2"
    }
  ],
  "educations": [
    {
      "id": "edu-1",
      "institution": "",
      "major": "",
      "graduationYear": "",
      "achievement": ""
    }
  ],
  "hardSkills": ["..."],
  "softSkills": ["..."],
  "certifications": [
    {
      "id": "cert-1",
      "name": "",
      "issuer": "",
      "year": ""
    }
  ]
}`;

          const res = await model.generateContent(prompt);
          const parsed = safeParseJson<CVBuilderData>(res.response.text());

          if (parsed && parsed.personal) {
            const normalized: CVBuilderData = {
              personal: {
                fullName: String(parsed.personal.fullName || ""),
                targetRole: String(
                  parsed.personal.targetRole || answers.role || ""
                ),
                email: String(parsed.personal.email || ""),
                phone: String(parsed.personal.phone || ""),
                city: String(parsed.personal.city || ""),
                linkedin: String(parsed.personal.linkedin || ""),
                portfolio: String(parsed.personal.portfolio || ""),
              },
              summary: String(parsed.summary || ""),
              experiences: Array.isArray(parsed.experiences)
                ? parsed.experiences.map((e, i) => ({
                    id: e.id || `exp-ai-${i + 1}`,
                    company: String(e.company || ""),
                    role: String(e.role || ""),
                    period: String(e.period || ""),
                    description: String(e.description || ""),
                  }))
                : [],
              educations: Array.isArray(parsed.educations)
                ? parsed.educations.map((e, i) => ({
                    id: e.id || `edu-ai-${i + 1}`,
                    institution: String(e.institution || ""),
                    major: String(e.major || ""),
                    graduationYear: String(e.graduationYear || ""),
                    achievement: String(e.achievement || ""),
                  }))
                : [],
              hardSkills: Array.isArray(parsed.hardSkills)
                ? parsed.hardSkills.map((s) => String(s).trim()).filter(Boolean)
                : [],
              softSkills: Array.isArray(parsed.softSkills)
                ? parsed.softSkills.map((s) => String(s).trim()).filter(Boolean)
                : [],
              certifications: Array.isArray(parsed.certifications)
                ? parsed.certifications.map((c, i) => ({
                    id: c.id || `cert-ai-${i + 1}`,
                    name: String(c.name || ""),
                    issuer: String(c.issuer || ""),
                    year: String(c.year || ""),
                  }))
                : [],
            };

            return NextResponse.json({ cvData: normalized, aiPowered: true });
          }
        } catch (err) {
          console.error("Gemini assemble_cv error:", err);
        }
      }

      return NextResponse.json({
        cvData: fallbackAssemble(answers, language),
        aiPowered: false,
      });
    }

    return NextResponse.json({ error: "Aksi tidak valid." }, { status: 400 });
  } catch (err) {
    console.error("Error in /api/ai/cv-interview:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses wawancara AI." },
      { status: 500 }
    );
  }
}
