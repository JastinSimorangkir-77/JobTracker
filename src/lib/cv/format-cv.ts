import { CVBuilderData } from "@/types/cv-builder";

export function parseBulletLines(description: string): string[] {
  return description
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\s•\-*]+/, "").trim())
    .filter(Boolean);
}

export function formatCvToStructuredText(data: CVBuilderData): string {
  const lines: string[] = [];
  const { personal } = data;

  if (personal.fullName.trim()) {
    lines.push(personal.fullName.trim().toUpperCase());
  }
  if (personal.targetRole.trim()) {
    lines.push(personal.targetRole.trim());
  }

  const contactParts = [
    personal.city,
    personal.email,
    personal.phone,
    personal.linkedin,
    personal.portfolio,
  ]
    .map((s) => s.trim())
    .filter(Boolean);

  if (contactParts.length > 0) {
    lines.push(contactParts.join(" | "));
  }

  if (data.summary.trim()) {
    lines.push("", "RINGKASAN PROFESIONAL", data.summary.trim());
  }

  const validExps = data.experiences.filter(
    (e) => e.company.trim() || e.role.trim() || e.description.trim()
  );
  if (validExps.length > 0) {
    lines.push("", "PENGALAMAN KERJA & PROYEK");
    for (const exp of validExps) {
      const header = [exp.role.trim(), exp.company.trim()]
        .filter(Boolean)
        .join(" — ");
      lines.push(
        exp.period.trim() ? `${header} (${exp.period.trim()})` : header
      );
      for (const bullet of parseBulletLines(exp.description)) {
        lines.push(`- ${bullet}`);
      }
      lines.push("");
    }
  }

  const validEdus = data.educations.filter(
    (e) => e.institution.trim() || e.major.trim()
  );
  if (validEdus.length > 0) {
    lines.push("PENDIDIKAN");
    for (const edu of validEdus) {
      const eduHeader = [edu.institution.trim(), edu.major.trim()]
        .filter(Boolean)
        .join(" — ");
      lines.push(
        edu.graduationYear.trim()
          ? `${eduHeader} (${edu.graduationYear.trim()})`
          : eduHeader
      );
      if (edu.achievement.trim()) {
        lines.push(`  ${edu.achievement.trim()}`);
      }
    }
    lines.push("");
  }

  if (data.hardSkills.length > 0 || data.softSkills.length > 0) {
    lines.push("KEAHLIAN");
    if (data.hardSkills.length > 0) {
      lines.push(`Hard Skills: ${data.hardSkills.join(", ")}`);
    }
    if (data.softSkills.length > 0) {
      lines.push(`Soft Skills: ${data.softSkills.join(", ")}`);
    }
    lines.push("");
  }

  const validCerts = data.certifications.filter((c) => c.name.trim());
  if (validCerts.length > 0) {
    lines.push("SERTIFIKASI & PENGHARGAAN");
    for (const cert of validCerts) {
      const detail = [cert.issuer.trim(), cert.year.trim()]
        .filter(Boolean)
        .join(", ");
      lines.push(detail ? `- ${cert.name.trim()} (${detail})` : `- ${cert.name.trim()}`);
    }
  }

  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
