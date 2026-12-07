import { CVBuilderData } from "@/types/cv-builder";
import { parseBulletLines } from "@/lib/cv/format-cv";

export async function exportCvToPdf(
  data: CVBuilderData,
  language: "id" | "en" = "id"
) {
  // Dynamic import ensures jsPDF is only loaded on the client (Next.js App Router safe)
  const { jsPDF } = await import("jspdf");

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 18;
  const maxWidth = pageWidth - marginX * 2;
  let y = 18;

  const labels =
    language === "en"
      ? {
          summary: "PROFESSIONAL SUMMARY",
          experience: "WORK EXPERIENCE & PROJECTS",
          education: "EDUCATION",
          skills: "SKILLS",
          certifications: "CERTIFICATIONS & AWARDS",
        }
      : {
          summary: "RINGKASAN PROFESIONAL",
          experience: "PENGALAMAN KERJA & PROYEK",
          education: "PENDIDIKAN",
          skills: "KEAHLIAN",
          certifications: "SERTIFIKASI & PENGHARGAAN",
        };

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(12);
    y += 3;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42); // Slate-900
    doc.text(title, marginX, y);
    y += 1.8;
    doc.setDrawColor(203, 213, 225); // Slate-300
    doc.setLineWidth(0.35);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 4.5;
  };

  // Header: Full Name
  const name = data.personal.fullName.trim() || "Nama Lengkap";
  doc.setFont("helvetica", "bold");
  doc.setFontSize(19);
  doc.setTextColor(15, 23, 42);
  doc.text(name, marginX, y);
  y += 6.5;

  // Target Role
  if (data.personal.targetRole.trim()) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(79, 70, 229); // Indigo-600
    doc.text(data.personal.targetRole.trim(), marginX, y);
    y += 5.5;
  }

  // Contact Line
  const contacts = [
    data.personal.city,
    data.personal.email,
    data.personal.phone,
    data.personal.linkedin,
    data.personal.portfolio,
  ]
    .map((s) => s.trim())
    .filter(Boolean);

  if (contacts.length > 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.8);
    doc.setTextColor(71, 85, 105); // Slate-600
    const contactLines = doc.splitTextToSize(contacts.join("  |  "), maxWidth);
    doc.text(contactLines, marginX, y);
    y += contactLines.length * 4 + 2;
  }

  // Professional Summary
  if (data.summary.trim()) {
    drawSectionHeading(labels.summary);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    const summaryLines = doc.splitTextToSize(data.summary.trim(), maxWidth);
    ensureSpace(summaryLines.length * 4.4);
    doc.text(summaryLines, marginX, y);
    y += summaryLines.length * 4.4 + 2;
  }

  // Experiences
  const validExps = data.experiences.filter(
    (e) => e.company.trim() || e.role.trim() || e.description.trim()
  );
  if (validExps.length > 0) {
    drawSectionHeading(labels.experience);
    for (const exp of validExps) {
      ensureSpace(14);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      const roleTitle = exp.role.trim() || exp.company.trim();
      doc.text(roleTitle, marginX, y);

      if (exp.period.trim()) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.8);
        doc.setTextColor(100, 116, 139);
        doc.text(exp.period.trim(), pageWidth - marginX, y, { align: "right" });
      }
      y += 4.5;

      if (exp.company.trim() && exp.role.trim()) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(71, 85, 105);
        doc.text(exp.company.trim(), marginX, y);
        y += 4.3;
      }

      const bullets = parseBulletLines(exp.description);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.2);
      doc.setTextColor(30, 41, 59);
      for (const bullet of bullets) {
        const wrapped = doc.splitTextToSize(bullet, maxWidth - 5);
        ensureSpace(wrapped.length * 4.3);
        doc.text("•", marginX + 1, y);
        doc.text(wrapped, marginX + 5, y);
        y += wrapped.length * 4.3 + 0.8;
      }
      y += 2.5;
    }
  }

  // Education
  const validEdus = data.educations.filter(
    (e) => e.institution.trim() || e.major.trim()
  );
  if (validEdus.length > 0) {
    drawSectionHeading(labels.education);
    for (const edu of validEdus) {
      ensureSpace(12);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(edu.institution.trim() || edu.major.trim(), marginX, y);

      if (edu.graduationYear.trim()) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.8);
        doc.setTextColor(100, 116, 139);
        doc.text(edu.graduationYear.trim(), pageWidth - marginX, y, {
          align: "right",
        });
      }
      y += 4.5;

      const subLine = [edu.major.trim(), edu.achievement.trim()]
        .filter(Boolean)
        .join("  •  ");
      if (subLine) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.2);
        doc.setTextColor(51, 65, 85);
        const wrapped = doc.splitTextToSize(subLine, maxWidth);
        doc.text(wrapped, marginX, y);
        y += wrapped.length * 4.3 + 2;
      }
    }
  }

  // Skills
  if (data.hardSkills.length > 0 || data.softSkills.length > 0) {
    drawSectionHeading(labels.skills);
    doc.setFontSize(9.2);

    if (data.hardSkills.length > 0) {
      const hardText = `Hard Skills: ${data.hardSkills.join(", ")}`;
      const wrapped = doc.splitTextToSize(hardText, maxWidth);
      ensureSpace(wrapped.length * 4.4);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(30, 41, 59);
      doc.text(wrapped, marginX, y);
      y += wrapped.length * 4.4 + 1.5;
    }

    if (data.softSkills.length > 0) {
      const softText = `Soft Skills: ${data.softSkills.join(", ")}`;
      const wrapped = doc.splitTextToSize(softText, maxWidth);
      ensureSpace(wrapped.length * 4.4);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(30, 41, 59);
      doc.text(wrapped, marginX, y);
      y += wrapped.length * 4.4 + 2;
    }
  }

  // Certifications
  const validCerts = data.certifications.filter((c) => c.name.trim());
  if (validCerts.length > 0) {
    drawSectionHeading(labels.certifications);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.2);
    doc.setTextColor(30, 41, 59);
    for (const cert of validCerts) {
      ensureSpace(6);
      const detail = [cert.issuer.trim(), cert.year.trim()]
        .filter(Boolean)
        .join(" — ");
      const line = detail ? `${cert.name.trim()} (${detail})` : cert.name.trim();
      const wrapped = doc.splitTextToSize(line, maxWidth - 5);
      doc.text("•", marginX + 1, y);
      doc.text(wrapped, marginX + 5, y);
      y += wrapped.length * 4.3 + 1;
    }
  }

  const safeName = (data.personal.fullName.trim() || "Profesional")
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, "_");

  doc.save(`CV_${safeName || "Profesional"}.pdf`);
}
