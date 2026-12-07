import { NextResponse } from "next/server";
import {
  getGeminiModel,
  isGeminiConfigured,
  safeParseJson,
} from "@/lib/ai/gemini";

interface CoverLetterResponse {
  subject: string;
  coverLetter: string;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const cvText = String(body.cvText || "").trim();
    const jobDescription = String(body.jobDescription || "").trim();
    const position = String(body.position || "Posisi Target").trim();
    const companyName = String(body.companyName || "Perusahaan").trim();
    const applicantName = String(body.applicantName || "Kandidat").trim();
    const applicantEmail = String(body.applicantEmail || "").trim();
    const language: "id" | "en" = body.language === "en" ? "en" : "id";
    const tone: "formal" | "enthusiastic" | "concise" =
      body.tone === "enthusiastic" || body.tone === "concise"
        ? body.tone
        : "formal";

    if (!cvText) {
      return NextResponse.json(
        { error: "Teks CV wajib tersedia sebelum membuat draf lamaran." },
        { status: 400 }
      );
    }

    let generated: CoverLetterResponse | null = null;
    let aiPowered = false;

    if (isGeminiConfigured()) {
      try {
        const model = getGeminiModel(true);
        const langLabel =
          language === "en" ? "English (professional)" : "Bahasa Indonesia";
        const toneLabel =
          tone === "concise"
            ? "Ringkas & langsung pada poin (gaya startup modern)"
            : tone === "enthusiastic"
              ? "Antusias, hangat, dan kolaboratif"
              : "Profesional, tegas, dan terstruktur";

        const prompt = `Anda adalah penulis surat lamaran profesional untuk berbagai bidang pekerjaan.
Buatkan draf email lamaran kerja / Cover Letter yang siap dikirim ke HRD untuk posisi "${position}" di "${companyName}".
- Bahasa: ${langLabel}
- Gaya penulisan: ${toneLabel}
- Nama pelamar: ${applicantName}
- Email pelamar: ${applicantEmail}
- Kaitkan pengalaman & skill nyata dari CV pelamar dengan kebutuhan lowongan (jangan mengarang pengalaman yang tidak ada di CV).

Kembalikan HANYA JSON valid dengan format:
{
  "subject": "Subjek email lamaran yang profesional",
  "coverLetter": "Isi surat lamaran lengkap dengan paragraf rapi menggunakan \\n\\n"
}

CV PELAMAR:
${cvText.slice(0, 8000)}

DESKRIPSI LOWONGAN:
${jobDescription.slice(0, 4000)}`;

        const aiResponse = await model.generateContent(prompt);
        const parsed = safeParseJson<CoverLetterResponse>(
          aiResponse.response.text()
        );
        if (parsed?.coverLetter) {
          generated = {
            subject:
              parsed.subject ||
              (language === "en"
                ? `Application for ${position} — ${applicantName}`
                : `Lamaran Posisi ${position} — ${applicantName}`),
            coverLetter: parsed.coverLetter,
          };
          aiPowered = true;
        }
      } catch (aiErr) {
        console.error("Gemini cover letter error, falling back:", aiErr);
      }
    }

    if (!generated) {
      if (language === "en") {
        generated = {
          subject: `Application for ${position} — ${applicantName}`,
          coverLetter: `Dear ${companyName} Hiring Team,

I am writing to express my strong interest in the ${position} role at ${companyName}. Based on my background and hands-on experience outlined in my CV, I am confident in my ability to deliver measurable value and collaborate effectively with your team.

I have attached my resume for your review and would welcome the opportunity to discuss how my skills align with ${companyName}'s goals.

Thank you for your time and consideration.

Best regards,
${applicantName}${applicantEmail ? `\n${applicantEmail}` : ""}`,
        };
      } else {
        generated = {
          subject: `Lamaran Pekerjaan: ${position} — ${applicantName}`,
          coverLetter: `Yth. Tim Rekrutmen ${companyName},

Dengan hormat, melalui email ini saya bermaksud mengajukan lamaran untuk posisi ${position} di ${companyName}. Berdasarkan pengalaman serta keahlian yang saya miliki sebagaimana terlampir pada CV, saya yakin dapat berkontribusi secara nyata terhadap target dan pertumbuhan tim di ${companyName}.

Saya siap mengikuti tahap seleksi maupun berdiskusi lebih lanjut mengenai kontribusi yang dapat saya berikan. Terima kasih atas waktu dan perhatian Bapak/Ibu.

Hormat saya,
${applicantName}${applicantEmail ? `\n${applicantEmail}` : ""}`,
        };
      }
    }

    return NextResponse.json({
      ...generated,
      aiPowered,
    });
  } catch (err) {
    console.error("Error in /api/ai/cover-letter:", err);
    return NextResponse.json(
      { error: "Gagal membuat draf lamaran. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
