"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Loader2,
  Sparkles,
  Upload,
  Wand2,
} from "lucide-react";
import { useJobTrack } from "@/context/jobtrack-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const CROSS_INDUSTRY_KEYWORDS = [
  "Project Management",
  "Campaign Strategy",
  "Data Analysis",
  "Budgeting",
  "Negotiation",
  "Stakeholder Communication",
  "CRM",
  "Copywriting",
  "Microsoft Excel",
  "Public Speaking",
  "Leadership",
  "Financial Modeling",
  "Forecasting",
  "Recruitment",
  "People Ops",
  "Employee Relations",
  "Operations",
  "Supply Chain",
  "Vendor Management",
  "B2B Sales",
  "Client Relations",
  "SEO",
  "Social Media",
  "Figma",
  "User Research",
  "Next.js",
  "TypeScript",
  "React",
  "SQL",
  "Analytics",
  "KPI",
  "Risk Management",
  "Compliance",
  "Quality Assurance",
];

const STOPWORDS = new Set([
  "kami", "yang", "untuk", "dengan", "atau", "dan", "dalam", "pada", "dari",
  "sebagai", "memiliki", "mengelola", "mampu", "baik", "akan", "serta", "tahun",
  "pengalaman", "bidang", "kerja", "tim", "produk", "perusahaan", "posisi",
  "with", "and", "the", "for", "that", "this", "from", "have", "will", "your",
  "team", "work", "experience", "years", "strong", "ability", "skills",
]);

function extractDynamicKeywords(jdText: string): string[] {
  const jdLower = jdText.toLowerCase();
  const dictMatches = CROSS_INDUSTRY_KEYWORDS.filter((kw) =>
    jdLower.includes(kw.toLowerCase())
  );

  // Also extract capitalized multi-word or notable terms from the JD itself
  const capitalizedMatches =
    jdText.match(/\b[A-Z][a-zA-Z0-9+/&-]{2,}(?:\s+[A-Z][a-zA-Z0-9+/&-]{2,})?\b/g) ||
    [];
  const filteredDynamic = capitalizedMatches
    .map((w) => w.trim())
    .filter((w) => !STOPWORDS.has(w.toLowerCase()) && w.length >= 3);

  const combined = Array.from(new Set([...dictMatches, ...filteredDynamic]));
  return combined.slice(0, 14);
}

function analyzeCV(cvText: string, jdText: string) {
  const cvLower = cvText.toLowerCase();
  const extracted = extractDynamicKeywords(jdText);

  const evalSet =
    extracted.length >= 4 ? extracted : CROSS_INDUSTRY_KEYWORDS.slice(0, 10);

  const matched = evalSet.filter((kw) => cvLower.includes(kw.toLowerCase()));
  const missing = evalSet.filter((kw) => !cvLower.includes(kw.toLowerCase()));

  const keywordRatio = evalSet.length > 0 ? matched.length / evalSet.length : 0.7;
  const hasMetrics = /\d+%|\d+\+|\d+x/i.test(cvText);
  const lengthScore = cvText.trim().length > 400 ? 15 : 8;
  const metricBonus = hasMetrics ? 12 : 4;

  const score = Math.min(
    98,
    Math.max(42, Math.round(keywordRatio * 73 + lengthScore + metricBonus))
  );

  const recommendations: string[] = [];
  if (missing.length > 0) {
    recommendations.push(
      `Sertakan kata kunci yang relevan dengan lowongan: ${missing.slice(0, 3).join(", ")}.`
    );
  }
  if (!hasMetrics) {
    recommendations.push(
      "Tambahkan metrik terukur (contoh: 'meningkatkan performa 35%') agar lebih menonjol di ATS."
    );
  } else {
    recommendations.push(
      "Metrik pencapaian terukur sudah terdeteksi dengan baik di pengalaman kerja Anda."
    );
  }
  recommendations.push(
    "Pastikan ringkasan profil menyebutkan peran target secara eksplisit di paragraf pertama."
  );

  return { score, matched, missing, recommendations };
}

export default function CVMatcherPage() {
  const { cv, updateCV, jobs, profile, addActivity } = useJobTrack();

  const [activeTab, setActiveTab] = useState<"matcher" | "cover-letter">(
    "matcher"
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(true);

  // Cover letter state
  const [selectedJobId, setSelectedJobId] = useState<string>(
    jobs[0]?.id || ""
  );
  const [tone, setTone] = useState<"formal" | "enthusiastic" | "concise">(
    "formal"
  );
  const [language, setLanguage] = useState<"id" | "en">("id");
  const [isGenerating, setIsGenerating] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [copied, setCopied] = useState(false);

  const analysis = useMemo(
    () => analyzeCV(cv.rawText, cv.jobDescription),
    [cv.rawText, cv.jobDescription]
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = String(ev.target?.result || "");
      if (content.trim()) {
        updateCV({
          fileName: file.name,
          lastUpdated: "Baru saja",
          rawText: content,
        });
      }
    };
    reader.readAsText(file);
  };

  const handleRunAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setHasAnalyzed(true);
      addActivity({
        title: "Analisis CV Selesai",
        description: `Skor kecocokan ATS: ${analysis.score}% untuk ${cv.targetJobTitle}.`,
        type: "cv",
      });
    }, 650);
  };

  const handleAddKeywordToCV = (kw: string) => {
    if (cv.rawText.toLowerCase().includes(kw.toLowerCase())) return;
    updateCV({
      rawText: `${cv.rawText.trim()}, ${kw}`,
      lastUpdated: "Baru saja",
    });
  };

  const handleGenerateCoverLetter = () => {
    setIsGenerating(true);
    const targetJob = jobs.find((j) => j.id === selectedJobId);
    const companyName = targetJob?.company || "Perusahaan Impian";
    const roleName = targetJob?.role || cv.targetJobTitle || "Posisi Target";
    const topSkills = profile.skills.slice(0, 4).join(", ");

    setTimeout(() => {
      let generated = "";
      if (language === "id") {
        if (tone === "concise") {
          generated = `Halo Tim Rekrutmen ${companyName},

Saya ${profile.name}, seorang ${profile.headline} dengan keahlian di bidang ${topSkills}. Saya sangat tertarik melamar posisi ${roleName} di ${companyName}.

${profile.bio} Saya yakin kombinasi pengalaman praktis dan kemampuan kolaborasi saya dapat memberikan kontribusi nyata bagi target tim ${companyName}.

Terima kasih atas waktu dan pertimbangannya. Saya siap berdiskusi lebih lanjut.

Salam hangat,
${profile.name}
${profile.email}`;
        } else {
          generated = `Yth. Tim Rekrutmen ${companyName},

Dengan penuh antusiasme, saya mengajukan lamaran untuk posisi ${roleName} di ${companyName}. Sebagai ${profile.headline}, saya memiliki ketertarikan besar terhadap standar profesionalisme serta kontribusi ${companyName} di industrinya.

${profile.bio} Keahlian utama yang siap saya bawa meliputi:
• Penguasaan praktis di bidang ${topSkills} yang relevan dengan kebutuhan posisi ${roleName}.
• Kemampuan analisis, manajemen prioritas, dan eksekusi target secara terukur.
• Kolaborasi lintas divisi serta komunikasi yang jelas dengan berbagai pemangku kepentingan.

${
  tone === "enthusiastic"
    ? `Budaya kerja kolaboratif dan visi pertumbuhan di ${companyName} sangat selaras dengan nilai profesional saya, dan saya bersemangat untuk turut berkontribusi sejak hari pertama.`
    : `Saya percaya latar belakang pengalaman serta dedikasi saya terhadap kualitas kerja akan menjadi nilai tambah yang signifikan bagi ${companyName}.`
}

Terima kasih atas perhatian Bapak/Ibu. Saya menantikan kesempatan untuk berdiskusi lebih lanjut mengenai bagaimana saya dapat berkontribusi di ${companyName}.

Hormat saya,
${profile.name}
${profile.email} | ${profile.location}`;
        }
      } else {
        generated = `Dear ${companyName} Hiring Team,

I am writing to express my strong interest in the ${roleName} position at ${companyName}. As a ${profile.headline} with strong capabilities in ${topSkills}, I admire ${companyName}'s commitment to excellence and impact.

${profile.bio} Through my previous roles, I have consistently delivered measurable results, collaborated effectively across teams, and maintained high standards of execution.

I would welcome the opportunity to bring my experience and dedication to ${companyName}. Thank you for your time and consideration.

Best regards,
${profile.name}
${profile.email}`;
      }

      setCoverLetter(generated);
      setIsGenerating(false);
      addActivity({
        title: `Cover Letter Dibuat — ${companyName}`,
        description: `Draft cover letter untuk posisi ${roleName} berhasil digenerate.`,
        type: "cv",
      });
    }, 700);
  };

  const handleCopy = async () => {
    if (!coverLetter) return;
    await navigator.clipboard.writeText(coverLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTxt = () => {
    if (!coverLetter) return;
    const blob = new Blob([coverLetter], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Cover_Letter_${profile.name.replace(/\s+/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Mode Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => setActiveTab("matcher")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all cursor-pointer",
              activeTab === "matcher"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-500 hover:text-slate-900"
            )}
          >
            <Sparkles className="h-4 w-4 text-indigo-600" />
            Analisis CV &amp; ATS Matcher
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("cover-letter")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all cursor-pointer",
              activeTab === "cover-letter"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-500 hover:text-slate-900"
            )}
          >
            <Wand2 className="h-4 w-4 text-indigo-600" />
            Generator Cover Letter
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <FileText className="h-4 w-4 text-slate-400" />
          <span>
            CV Aktif: <strong className="text-slate-800">{cv.fileName}</strong>
          </span>
          <span>•</span>
          <span>Diperbarui {cv.lastUpdated}</span>
        </div>
      </div>

      {activeTab === "matcher" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: CV & Job Description Inputs */}
          <div className="space-y-5 lg:col-span-7">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle>Konten CV Anda</CardTitle>
                  <CardDescription>
                    Unggah file teks (.txt/.md) atau edit langsung isi CV Anda.
                  </CardDescription>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                  <Upload className="h-3.5 w-3.5 text-indigo-600" />
                  Unggah CV
                  <input
                    type="file"
                    accept=".txt,.md"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </label>
              </CardHeader>
              <CardContent>
                <Textarea
                  rows={10}
                  value={cv.rawText}
                  onChange={(e) =>
                    updateCV({ rawText: e.target.value, lastUpdated: "Baru saja" })
                  }
                  className="font-mono text-xs leading-relaxed"
                  placeholder="Tempelkan teks CV Anda di sini..."
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Deskripsi Pekerjaan Target (Job Description)</CardTitle>
                <CardDescription>
                  Tempel deskripsi lowongan untuk mencocokkan kata kunci ATS.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700">
                    Judul Posisi Target
                  </label>
                  <Input
                    value={cv.targetJobTitle}
                    onChange={(e) => updateCV({ targetJobTitle: e.target.value })}
                    placeholder="cth. Product Marketing Manager, Staff HR, Akuntan"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700">
                    Kualifikasi &amp; Tanggung Jawab
                  </label>
                  <Textarea
                    rows={7}
                    value={cv.jobDescription}
                    onChange={(e) => updateCV({ jobDescription: e.target.value })}
                    placeholder="Tempel deskripsi lowongan di sini..."
                  />
                </div>
                <div className="flex justify-end pt-1">
                  <Button onClick={handleRunAnalysis} disabled={isAnalyzing}>
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Menganalisis CV...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Analisis Kecocokan AI
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: ATS Score & Recommendations */}
          <div className="space-y-5 lg:col-span-5">
            <Card>
              <CardHeader>
                <CardTitle>Skor Kecocokan ATS</CardTitle>
                <CardDescription>
                  Evaluasi otomatis berdasarkan kata kunci teknis &amp; struktur CV.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {hasAnalyzed && (
                  <>
                    <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                      <div>
                        <span className="text-xs font-medium text-slate-500">
                          Match Score
                        </span>
                        <div className="mt-1 flex items-baseline gap-2">
                          <span
                            className={cn(
                              "text-4xl font-extrabold tracking-tight tabular-nums",
                              analysis.score >= 80
                                ? "text-emerald-600"
                                : analysis.score >= 65
                                  ? "text-indigo-600"
                                  : "text-amber-600"
                            )}
                          >
                            {analysis.score}%
                          </span>
                          <Badge
                            variant={
                              analysis.score >= 80
                                ? "emerald"
                                : analysis.score >= 65
                                  ? "default"
                                  : "amber"
                            }
                          >
                            {analysis.score >= 80
                              ? "Sangat Kuat"
                              : analysis.score >= 65
                                ? "Cukup Baik"
                                : "Perlu Optimasi"}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right text-xs text-slate-500">
                        <p className="font-semibold text-slate-900 tabular-nums">
                          {analysis.matched.length} /{" "}
                          {analysis.matched.length + analysis.missing.length}
                        </p>
                        <p>Kata kunci cocok</p>
                      </div>
                    </div>

                    <Progress
                      value={analysis.score}
                      className="h-2.5"
                      indicatorClassName={
                        analysis.score >= 80 ? "bg-emerald-500" : "bg-indigo-600"
                      }
                    />

                    {/* Matched Keywords */}
                    <div className="space-y-2">
                      <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        Kata Kunci Terpenuhi ({analysis.matched.length})
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {analysis.matched.map((kw) => (
                          <Badge key={kw} variant="emerald">
                            {kw}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Missing Keywords */}
                    <div className="space-y-2">
                      <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
                        Kata Kunci Belum Ada ({analysis.missing.length})
                      </h4>
                      {analysis.missing.length === 0 ? (
                        <p className="text-xs text-emerald-600 font-medium">
                          Semua kata kunci utama dari lowongan sudah ada di CV Anda!
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.missing.map((kw) => (
                            <button
                              key={kw}
                              type="button"
                              onClick={() => handleAddKeywordToCV(kw)}
                              title="Klik untuk menambahkan ke CV"
                              className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 hover:bg-amber-100 transition-colors cursor-pointer"
                            >
                              + {kw}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Recommendations */}
                    <div className="space-y-2.5 border-t border-slate-100 pt-4">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Rekomendasi AI
                      </h4>
                      <ul className="space-y-2">
                        {analysis.recommendations.map((rec, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-700 leading-relaxed"
                          >
                            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">
                              {i + 1}
                            </span>
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        /* Cover Letter Generator Tab */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5 h-fit">
            <CardHeader>
              <CardTitle>Konfigurasi Cover Letter</CardTitle>
              <CardDescription>
                Sesuaikan target perusahaan, gaya bahasa, dan bahasa penulisan.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">
                  Pilih Lamaran dari Job Board
                </label>
                <Select
                  value={selectedJobId}
                  onChange={(e) => setSelectedJobId(e.target.value)}
                >
                  {jobs.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.role} — {j.company}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">
                  Gaya Penulisan (Tone)
                </label>
                <Select
                  value={tone}
                  onChange={(e) =>
                    setTone(
                      e.target.value as "formal" | "enthusiastic" | "concise"
                    )
                  }
                >
                  <option value="formal">Profesional &amp; Tegas</option>
                  <option value="enthusiastic">Antusias &amp; Kolaboratif</option>
                  <option value="concise">Ringkas (Gaya Startup)</option>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">
                  Bahasa
                </label>
                <Select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as "id" | "en")}
                >
                  <option value="id">Bahasa Indonesia</option>
                  <option value="en">English (International)</option>
                </Select>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-xs text-slate-600">
                <p className="font-medium text-slate-800">
                  Keahlian yang akan disorot:
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {profile.skills.slice(0, 5).map((s) => (
                    <Badge key={s} variant="outline">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>

              <Button
                className="w-full"
                onClick={handleGenerateCoverLetter}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menyusun Cover Letter...
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4" />
                    Generate Cover Letter
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Hasil Draft Cover Letter</CardTitle>
                <CardDescription>
                  Anda dapat menyunting langsung teks di bawah sebelum menyalinnya.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!coverLetter}
                  onClick={handleCopy}
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Salin
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!coverLetter}
                  onClick={handleDownloadTxt}
                >
                  <Download className="h-3.5 w-3.5" />
                  Unduh .txt
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {coverLetter ? (
                <Textarea
                  rows={16}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  className="text-sm leading-relaxed"
                />
              ) : (
                <div className="flex h-[340px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Wand2 className="h-5 w-5" />
                  </div>
                  <h4 className="mt-3 text-sm font-semibold text-slate-900">
                    Siap Membuat Cover Letter Personal
                  </h4>
                  <p className="mt-1 max-w-sm text-xs text-slate-500">
                    Pilih posisi target di sebelah kiri lalu klik{" "}
                    <strong>Generate Cover Letter</strong> untuk membuat surat
                    lamaran yang terstruktur rapi.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
