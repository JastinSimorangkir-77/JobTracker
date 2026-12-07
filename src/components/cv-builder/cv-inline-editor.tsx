"use client";

import React, { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { CVBuilderData } from "@/types/cv-builder";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface CVInlineEditorProps {
  data: CVBuilderData;
  onChange: React.Dispatch<React.SetStateAction<CVBuilderData>>;
}

export function CVInlineEditor({ data, onChange }: CVInlineEditorProps) {
  const [hardInput, setHardInput] = useState("");
  const [softInput, setSoftInput] = useState("");

  const addHard = () => {
    const v = hardInput.trim();
    if (!v || data.hardSkills.includes(v)) return;
    onChange((prev) => ({ ...prev, hardSkills: [...prev.hardSkills, v] }));
    setHardInput("");
  };

  const addSoft = () => {
    const v = softInput.trim();
    if (!v || data.softSkills.includes(v)) return;
    onChange((prev) => ({ ...prev, softSkills: [...prev.softSkills, v] }));
    setSoftInput("");
  };

  return (
    <div className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs max-h-[880px] overflow-y-auto">
      {/* Personal Info */}
      <section className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Informasi Pribadi &amp; Kontak
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <Input
            placeholder="Nama Lengkap"
            value={data.personal.fullName}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                personal: { ...p.personal, fullName: e.target.value },
              }))
            }
          />
          <Input
            placeholder="Posisi Target"
            value={data.personal.targetRole}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                personal: { ...p.personal, targetRole: e.target.value },
              }))
            }
          />
          <Input
            placeholder="Email"
            value={data.personal.email}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                personal: { ...p.personal, email: e.target.value },
              }))
            }
          />
          <Input
            placeholder="Nomor HP"
            value={data.personal.phone}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                personal: { ...p.personal, phone: e.target.value },
              }))
            }
          />
          <Input
            placeholder="Kota Domisili"
            value={data.personal.city}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                personal: { ...p.personal, city: e.target.value },
              }))
            }
          />
          <Input
            placeholder="LinkedIn / Portofolio"
            value={data.personal.linkedin}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                personal: { ...p.personal, linkedin: e.target.value },
              }))
            }
          />
        </div>
      </section>

      {/* Summary */}
      <section className="space-y-2 border-t border-slate-100 pt-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Ringkasan Profesional
        </h3>
        <Textarea
          rows={4}
          placeholder="Ringkasan profil profesional..."
          value={data.summary}
          onChange={(e) =>
            onChange((p) => ({ ...p, summary: e.target.value }))
          }
        />
      </section>

      {/* Experiences */}
      <section className="space-y-3 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Pengalaman / Proyek
          </h3>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              onChange((p) => ({
                ...p,
                experiences: [
                  ...p.experiences,
                  {
                    id: `exp-${Date.now()}`,
                    company: "",
                    role: "",
                    period: "",
                    description: "",
                  },
                ],
              }))
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah
          </Button>
        </div>
        {data.experiences.map((exp) => (
          <div
            key={exp.id}
            className="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="grid flex-1 grid-cols-1 sm:grid-cols-3 gap-2">
                <Input
                  placeholder="Posisi"
                  value={exp.role}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      experiences: p.experiences.map((item) =>
                        item.id === exp.id
                          ? { ...item, role: e.target.value }
                          : item
                      ),
                    }))
                  }
                />
                <Input
                  placeholder="Perusahaan/Proyek"
                  value={exp.company}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      experiences: p.experiences.map((item) =>
                        item.id === exp.id
                          ? { ...item, company: e.target.value }
                          : item
                      ),
                    }))
                  }
                />
                <Input
                  placeholder="Periode"
                  value={exp.period}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      experiences: p.experiences.map((item) =>
                        item.id === exp.id
                          ? { ...item, period: e.target.value }
                          : item
                      ),
                    }))
                  }
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    experiences: p.experiences.filter((i) => i.id !== exp.id),
                  }))
                }
                className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <Textarea
              rows={3}
              placeholder="- Poin pencapaian..."
              value={exp.description}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  experiences: p.experiences.map((item) =>
                    item.id === exp.id
                      ? { ...item, description: e.target.value }
                      : item
                  ),
                }))
              }
            />
          </div>
        ))}
      </section>

      {/* Education */}
      <section className="space-y-3 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Pendidikan
          </h3>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              onChange((p) => ({
                ...p,
                educations: [
                  ...p.educations,
                  {
                    id: `edu-${Date.now()}`,
                    institution: "",
                    major: "",
                    graduationYear: "",
                    achievement: "",
                  },
                ],
              }))
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah
          </Button>
        </div>
        {data.educations.map((edu) => (
          <div
            key={edu.id}
            className="flex items-start gap-2 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3"
          >
            <div className="grid flex-1 grid-cols-1 sm:grid-cols-2 gap-2">
              <Input
                placeholder="Institusi / Kampus"
                value={edu.institution}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    educations: p.educations.map((item) =>
                      item.id === edu.id
                        ? { ...item, institution: e.target.value }
                        : item
                    ),
                  }))
                }
              />
              <Input
                placeholder="Jurusan"
                value={edu.major}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    educations: p.educations.map((item) =>
                      item.id === edu.id
                        ? { ...item, major: e.target.value }
                        : item
                    ),
                  }))
                }
              />
              <Input
                placeholder="Tahun Lulus"
                value={edu.graduationYear}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    educations: p.educations.map((item) =>
                      item.id === edu.id
                        ? { ...item, graduationYear: e.target.value }
                        : item
                    ),
                  }))
                }
              />
              <Input
                placeholder="IPK / Prestasi"
                value={edu.achievement}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    educations: p.educations.map((item) =>
                      item.id === edu.id
                        ? { ...item, achievement: e.target.value }
                        : item
                    ),
                  }))
                }
              />
            </div>
            <button
              type="button"
              onClick={() =>
                onChange((p) => ({
                  ...p,
                  educations: p.educations.filter((i) => i.id !== edu.id),
                }))
              }
              className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </section>

      {/* Skills */}
      <section className="space-y-3 border-t border-slate-100 pt-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Keahlian
        </h3>
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {data.hardSkills.map((s) => (
              <Badge key={s} variant="default" className="gap-1">
                {s}
                <button
                  type="button"
                  onClick={() =>
                    onChange((p) => ({
                      ...p,
                      hardSkills: p.hardSkills.filter((x) => x !== s),
                    }))
                  }
                  className="cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Tambah Hard Skill..."
              value={hardInput}
              onChange={(e) => setHardInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addHard();
                }
              }}
            />
            <Button type="button" size="sm" variant="outline" onClick={addHard}>
              Tambah
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {data.softSkills.map((s) => (
              <Badge key={s} variant="emerald" className="gap-1">
                {s}
                <button
                  type="button"
                  onClick={() =>
                    onChange((p) => ({
                      ...p,
                      softSkills: p.softSkills.filter((x) => x !== s),
                    }))
                  }
                  className="cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Tambah Soft Skill..."
              value={softInput}
              onChange={(e) => setSoftInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSoft();
                }
              }}
            />
            <Button type="button" size="sm" variant="outline" onClick={addSoft}>
              Tambah
            </Button>
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section className="space-y-3 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Sertifikasi / Penghargaan
          </h3>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              onChange((p) => ({
                ...p,
                certifications: [
                  ...p.certifications,
                  { id: `cert-${Date.now()}`, name: "", issuer: "", year: "" },
                ],
              }))
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah
          </Button>
        </div>
        {data.certifications.map((c) => (
          <div key={c.id} className="flex items-center gap-2">
            <Input
              placeholder="Nama Sertifikasi"
              value={c.name}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  certifications: p.certifications.map((item) =>
                    item.id === c.id ? { ...item, name: e.target.value } : item
                  ),
                }))
              }
            />
            <Input
              placeholder="Penerbit"
              className="w-36"
              value={c.issuer}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  certifications: p.certifications.map((item) =>
                    item.id === c.id
                      ? { ...item, issuer: e.target.value }
                      : item
                  ),
                }))
              }
            />
            <Input
              placeholder="Tahun"
              className="w-20"
              value={c.year}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  certifications: p.certifications.map((item) =>
                    item.id === c.id ? { ...item, year: e.target.value } : item
                  ),
                }))
              }
            />
            <button
              type="button"
              onClick={() =>
                onChange((p) => ({
                  ...p,
                  certifications: p.certifications.filter((i) => i.id !== c.id),
                }))
              }
              className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}
