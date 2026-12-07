"use client";

import React from "react";
import { CVBuilderData } from "@/types/cv-builder";
import { parseBulletLines } from "@/lib/cv/format-cv";

interface CVPreviewA4Props {
  data: CVBuilderData;
  language: "id" | "en";
}

export function CVPreviewA4({ data, language }: CVPreviewA4Props) {
  const { personal } = data;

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

  const contactItems = [
    personal.city,
    personal.email,
    personal.phone,
    personal.linkedin,
    personal.portfolio,
  ]
    .map((s) => s.trim())
    .filter(Boolean);

  const validExps = data.experiences.filter(
    (e) => e.company.trim() || e.role.trim() || e.description.trim()
  );
  const validEdus = data.educations.filter(
    (e) => e.institution.trim() || e.major.trim()
  );
  const validCerts = data.certifications.filter((c) => c.name.trim());

  const isCompletelyEmpty =
    !personal.fullName.trim() &&
    !personal.targetRole.trim() &&
    !data.summary.trim() &&
    validExps.length === 0 &&
    validEdus.length === 0 &&
    data.hardSkills.length === 0 &&
    data.softSkills.length === 0 &&
    validCerts.length === 0;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-slate-100/80 p-3 sm:p-5">
      <div className="mx-auto w-full max-w-[680px] min-h-[880px] rounded-lg border border-slate-200 bg-white px-7 py-8 sm:px-10 sm:py-10 text-slate-900 shadow-sm">
        {isCompletelyEmpty ? (
          <div className="flex h-[680px] flex-col items-center justify-center text-center text-slate-400">
            <p className="text-sm font-semibold text-slate-600">
              Pratinjau Kertas A4 (ATS-Friendly)
            </p>
            <p className="mt-1 max-w-xs text-xs">
              Mulai isi data di panel sebelah kiri—pratinjau CV Anda akan
              langsung terbentuk secara real-time di sini.
            </p>
          </div>
        ) : (
          <div className="space-y-5 text-[12.5px] leading-[1.55]">
            {/* Header */}
            <header className="space-y-1">
              <h1 className="text-[22px] font-bold tracking-tight text-slate-900 leading-tight">
                {personal.fullName.trim() || "Nama Lengkap Anda"}
              </h1>
              {personal.targetRole.trim() && (
                <p className="text-[13.5px] font-medium text-indigo-600">
                  {personal.targetRole.trim()}
                </p>
              )}
              {contactItems.length > 0 && (
                <p className="pt-1 text-[11px] text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  {contactItems.map((item, idx) => (
                    <React.Fragment key={idx}>
                      <span>{item}</span>
                      {idx < contactItems.length - 1 && (
                        <span className="text-slate-300">|</span>
                      )}
                    </React.Fragment>
                  ))}
                </p>
              )}
            </header>

            {/* Professional Summary */}
            {data.summary.trim() && (
              <section className="space-y-1.5">
                <h2 className="border-b border-slate-300 pb-1 text-[11px] font-bold tracking-[0.08em] text-slate-900">
                  {labels.summary}
                </h2>
                <p className="text-slate-700 whitespace-pre-line">
                  {data.summary.trim()}
                </p>
              </section>
            )}

            {/* Work Experience / Projects */}
            {validExps.length > 0 && (
              <section className="space-y-3">
                <h2 className="border-b border-slate-300 pb-1 text-[11px] font-bold tracking-[0.08em] text-slate-900">
                  {labels.experience}
                </h2>
                <div className="space-y-3.5">
                  {validExps.map((exp) => {
                    const bullets = parseBulletLines(exp.description);
                    return (
                      <div key={exp.id} className="space-y-1">
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="font-bold text-slate-900 text-[13px]">
                            {exp.role.trim() || exp.company.trim()}
                          </h3>
                          {exp.period.trim() && (
                            <span className="shrink-0 text-[11px] font-medium text-slate-500">
                              {exp.period.trim()}
                            </span>
                          )}
                        </div>
                        {exp.company.trim() && exp.role.trim() && (
                          <p className="text-[12px] font-semibold text-slate-600">
                            {exp.company.trim()}
                          </p>
                        )}
                        {bullets.length > 0 && (
                          <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-700">
                            {bullets.map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Education */}
            {validEdus.length > 0 && (
              <section className="space-y-2.5">
                <h2 className="border-b border-slate-300 pb-1 text-[11px] font-bold tracking-[0.08em] text-slate-900">
                  {labels.education}
                </h2>
                <div className="space-y-2.5">
                  {validEdus.map((edu) => (
                    <div key={edu.id}>
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="font-bold text-slate-900 text-[13px]">
                          {edu.institution.trim() || edu.major.trim()}
                        </h3>
                        {edu.graduationYear.trim() && (
                          <span className="shrink-0 text-[11px] font-medium text-slate-500">
                            {edu.graduationYear.trim()}
                          </span>
                        )}
                      </div>
                      {(edu.major.trim() || edu.achievement.trim()) && (
                        <p className="text-[12px] text-slate-700">
                          {[edu.major.trim(), edu.achievement.trim()]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Skills */}
            {(data.hardSkills.length > 0 || data.softSkills.length > 0) && (
              <section className="space-y-1.5">
                <h2 className="border-b border-slate-300 pb-1 text-[11px] font-bold tracking-[0.08em] text-slate-900">
                  {labels.skills}
                </h2>
                <div className="space-y-1 text-slate-700">
                  {data.hardSkills.length > 0 && (
                    <p>
                      <span className="font-semibold text-slate-900">
                        Hard Skills:{" "}
                      </span>
                      {data.hardSkills.join(", ")}
                    </p>
                  )}
                  {data.softSkills.length > 0 && (
                    <p>
                      <span className="font-semibold text-slate-900">
                        Soft Skills:{" "}
                      </span>
                      {data.softSkills.join(", ")}
                    </p>
                  )}
                </div>
              </section>
            )}

            {/* Certifications */}
            {validCerts.length > 0 && (
              <section className="space-y-1.5">
                <h2 className="border-b border-slate-300 pb-1 text-[11px] font-bold tracking-[0.08em] text-slate-900">
                  {labels.certifications}
                </h2>
                <ul className="list-disc space-y-1 pl-4 text-slate-700">
                  {validCerts.map((cert) => {
                    const meta = [cert.issuer.trim(), cert.year.trim()]
                      .filter(Boolean)
                      .join(" — ");
                    return (
                      <li key={cert.id}>
                        <span className="font-medium text-slate-900">
                          {cert.name.trim()}
                        </span>
                        {meta && (
                          <span className="text-slate-600"> ({meta})</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
