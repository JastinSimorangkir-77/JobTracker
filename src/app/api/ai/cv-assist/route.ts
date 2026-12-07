import { NextResponse } from "next/server";
import { getGeminiModel, isGeminiConfigured } from "@/lib/ai/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const mode = body.mode as "summary" | "polish_experience";
    const language: "id" | "en" = body.language === "en" ? "en" : "id";

    if (mode === "summary") {
      const targetRole = String(body.targetRole || "").trim();
      const skills: string[] = Array.isArray(body.skills) ? body.skills : [];
      const experiences: { role?: string; company?: string; description?: string }[] =
        Array.isArray(body.experiences) ? body.experiences : [];
      const educations: { institution?: string; major?: string }[] =
        Array.isArray(body.educations) ? body.educations : [];

      let resultText = "";
      let aiPowered = false;

      if (isGeminiConfigured()) {
        try {
          const model = getGeminiModel(false);
          const langLabel =
            language === "en" ? "English (professional ATS-friendly)" : "Bahasa Indonesia (profesional & ATS-friendly)";

          const expContext = experiences
            .filter((e) => e.role || e.company)
            .map((e) => `${e.role || ""} di ${e.company || ""}: ${(e.description || "").slice(0, 220)}`)
            .join("\n");

          const eduContext = educations
            .filter((e) => e.institution || e.major)
            .map((e) => `${e.major || ""} - ${e.institution || ""}`)
            .join(", ");

          const prompt = `Anda adalah penulis CV profesional ATS-friendly untuk semua bidang pekerjaan.
Buatkan 1 paragraf Ringkasan Profesional (Professional Summary) yang kuat, padat (3-4 kalimat), siap ditempel ke CV.
- Bahasa: ${langLabel}
- Posisi target: ${targetRole || "Profesional Umum"}
- Keahlian: ${skills.length > 0 ? skills.join(", ") : "Belum diisi"}
- Pengalaman: ${expContext || "Belum diisi"}
- Pendidikan: ${eduContext || "Belum diisi"}

Aturan:
- Kembalikan HANYA teks paragraf ringkasan tanpa judul, tanpa tanda kutip, dan tanpa bullet.
- Jangan mengarang angka palsu yang tidak masuk akal jika pengalaman belum diisi; fokus pada nilai jual, kesiapan kontribusi, dan kekuatan relevan.`;

          const res = await model.generateContent(prompt);
          resultText = res.response.text().trim();
          aiPowered = true;
        } catch (err) {
          console.error("Gemini summary error:", err);
        }
      }

      if (!resultText) {
        const roleLabel = targetRole || (language === "en" ? "dedicated professional" : "profesional");
        const skillsText = skills.slice(0, 4).join(", ");
        resultText =
          language === "en"
            ? `Results-oriented ${roleLabel} with a strong commitment to operational excellence and collaborative problem-solving.${skillsText ? ` Skilled in ${skillsText} to drive measurable outcomes.` : ""} Ready to contribute proactively to team goals and deliver high-quality work.`
            : `${roleLabel} yang berorientasi pada hasil dengan komitmen tinggi terhadap kualitas kerja, ketelitian, dan kolaborasi lintas tim.${skillsText ? ` Memiliki keahlian di bidang ${skillsText} untuk mendukung pencapaian target secara terukur.` : ""} Siap berkontribusi secara proaktif dan adaptif dalam lingkungan kerja yang dinamis.`;
      }

      return NextResponse.json({ text: resultText, aiPowered });
    }

    if (mode === "polish_experience") {
      const role = String(body.role || "").trim();
      const company = String(body.company || "").trim();
      const description = String(body.description || "").trim();

      let resultText = "";
      let aiPowered = false;

      if (isGeminiConfigured()) {
        try {
          const model = getGeminiModel(false);
          const langLabel =
            language === "en"
              ? "English (strong action verbs, ATS-friendly)"
              : "Bahasa Indonesia (kata kerja aktif yang kuat, ATS-friendly)";

          const prompt = `Anda adalah Career Coach & penulis CV ATS-friendly profesional.
Ubah deskripsi pengalaman kerja/proyek berikut menjadi 3 hingga 4 poin pencapaian profesional yang kuat, ringkas, menggunakan kata kerja aktif (action verbs), dan berorientasi hasil/dampak.
- Bahasa: ${langLabel}
- Posisi: ${role || "Tidak disebutkan"}
- Perusahaan/Proyek: ${company || "Tidak disebutkan"}
- Deskripsi awal dari pengguna:
${description || "Mengelola tugas harian, berkoordinasi dengan tim, dan menyelesaikan target proyek tepat waktu."}

Aturan format:
- Kembalikan HANYA daftar poin yang masing-masing diawali tanda "- " di baris baru.
- Tanpa pengantar, tanpa penutup, tanpa markdown bold (**).`;

          const res = await model.generateContent(prompt);
          resultText = res.response.text().replace(/\*\*/g, "").trim();
          aiPowered = true;
        } catch (err) {
          console.error("Gemini polish error:", err);
        }
      }

      if (!resultText) {
        resultText =
          language === "en"
            ? `- Executed key responsibilities as ${role || "team member"}${company ? ` at ${company}` : ""}, ensuring timely delivery and high quality standards.\n- Collaborated with cross-functional stakeholders to streamline workflows and improve day-to-day operational efficiency.\n- Tracked progress metrics and prepared structured reports to support management decision-making.`
            : `- Menjalankan tanggung jawab utama sebagai ${role || "anggota tim"}${company ? ` di ${company}` : ""} secara terstruktur dengan standar kualitas dan ketepatan waktu tinggi.\n- Berkolaborasi lintas divisi untuk menyederhanakan alur kerja serta meningkatkan efisiensi operasional harian.\n- Memantau indikator kinerja secara berkala dan menyusun laporan evaluasi yang mendukung pengambilan keputusan tim.`;
      }

      return NextResponse.json({ text: resultText, aiPowered });
    }

    return NextResponse.json(
      { error: "Mode bantuan AI tidak dikenal." },
      { status: 400 }
    );
  } catch (err) {
    console.error("Error in /api/ai/cv-assist:", err);
    return NextResponse.json(
      { error: "Gagal memproses bantuan AI. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
