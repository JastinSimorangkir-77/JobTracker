"use client";

import React, { useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  FileUp,
  Loader2,
  Mail,
  Sparkles,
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
import { CircularScore } from "@/components/cv/circular-score";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

interface MatchResultState {
  match_score: number;
  matching_skills: string[];
  missing_skills: string[];
  improvement_tips: string[];
  aiPowered?: boolean;
  savedToApplication?: boolean;
}

export default function CVMatcherPage() {
  const { toast } = useToast();
  const { cv, updateCV, jobs, updateJob, profile, updateProfile, addActivity } =
    useJobTrack();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [activeTab, setActiveTab] = useState<"matcher" | "cover-letter">(
    "matcher"
  );

  // PDF Upload state
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isParsingPdf, setIsParsingPdf] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Job Matcher state
  const [selectedApplicationId, setSelectedApplicationId] = useState<string>(
    jobs[0]?.id || "custom"
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [matchError, setMatchError] = useState<string | null>(null);
  const [matchResult, setMatchResult] = useState<MatchResultState | null>(null);

  // Cover Letter state
  const [clJobId, setClJobId] = useState<string>(jobs[0]?.id || "custom");
  const [tone, setTone] = useState<"formal" | "enthusiastic" | "concise">(
    "formal"
  );
  const [language, setLanguage] = useState<"id" | "en">("id");
  const [isGenerating, setIsGenerating] = useState(false);
  const [emailSubject, setEmailSubject] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [clAiPowered, setClAiPowered] = useState<boolean | null>(null);
  const [clError, setClError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const selectedJob =
    selectedApplicationId !== "custom"
      ? jobs.find((j) => j.id === selectedApplicationId) || null
      : null;

  const handleSelectApplication = (id: string) => {
    setSelectedApplicationId(id);
    if (id !== "custom") {
      const found = jobs.find((j) => j.id === id);
      if (found) {
        updateCV({
          targetJobTitle: `${found.role} — ${found.company}`,
          jobDescription: found.jobDescription || cv.jobDescription,
        });
      }
    }
  };

  const processUploadedFile = async (file: File) => {
    setUploadStatus(null);
    setIsParsingPdf(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/cv/parse", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        const msg = data.error || "Gagal membaca file CV.";
        setUploadStatus({ type: "error", message: msg });
        toast({ title: "Gagal unggah CV", description: msg, variant: "error" });
        return;
      }

      updateCV({
        fileName: data.fileName || file.name,
        lastUpdated: "Baru saja",
        rawText: data.cvText,
      });

      if (Array.isArray(data.extractedSkills) && data.extractedSkills.length > 0) {
        updateProfile({ skills: data.extractedSkills });
      }

      addActivity({
        title: `CV Diunggah — ${file.name}`,
        description: `${data.extractedSkills?.length || 0} keahlian utama berhasil diekstrak${data.savedToSupabase ? " dan disimpan ke Supabase." : "."}`,
        type: "cv",
      });

      setUploadStatus({
        type: "success",
        message: data.savedToSupabase
          ? `CV "${file.name}" berhasil diekstrak dan disimpan ke profil Supabase Anda.`
          : `CV "${file.name}" berhasil diekstrak (${data.extractedSkills?.length || 0} skill terdeteksi).`,
      });
      toast({
        title: "CV PDF berhasil diekstrak",
        description: `${data.extractedSkills?.length || 0} skill terdeteksi dari ${file.name}.`,
        variant: "success",
      });
    } catch {
      setUploadStatus({
        type: "error",
        message: "Terjadi kesalahan jaringan saat memproses file PDF.",
      });
      toast({
        title: "Gagal memproses PDF",
        description: "Periksa koneksi atau pastikan file PDF tidak terkunci.",
        variant: "error",
      });
    } finally {
      setIsParsingPdf(false);
    }
  };

  const handleDropFile = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processUploadedFile(file);
    }
  };

  const handleRunAnalysis = async () => {
    setMatchError(null);
    if (!cv.rawText.trim() || !cv.jobDescription.trim()) {
      setMatchError("Pastikan teks CV dan Deskripsi Lowongan sudah terisi.");
      return;
    }

    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/ai/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cvText: cv.rawText,
          jobDescription: cv.jobDescription,
          applicationId:
            selectedApplicationId !== "custom" ? selectedApplicationId : null,
          position: selectedJob?.role || cv.targetJobTitle,
          companyName: selectedJob?.company || "",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMatchError(data.error || "Gagal menganalisis kecocokan CV.");
        return;
      }

      setMatchResult(data);

      // Sync score & feedback to Job Board immediately
      if (selectedJob) {
        updateJob(selectedJob.id, {
          matchScore: data.match_score,
          jobDescription: cv.jobDescription,
          aiFeedback: Array.isArray(data.improvement_tips)
            ? data.improvement_tips[0]
            : undefined,
        });
      }

      addActivity({
        title: "Analisis Kecocokan AI Selesai",
        description: `Skor ${data.match_score}% untuk ${selectedJob ? `${selectedJob.role} (${selectedJob.company})` : cv.targetJobTitle}.`,
        type: "cv",
      });
      toast({
        title: `Analisis AI selesai — ${data.match_score}% Match`,
        description: data.savedToApplication
          ? "Skor otomatis tersimpan ke Job Board & Supabase."
          : "Lihat rekomendasi perbaikan CV di panel kanan.",
        variant: "success",
      });
    } catch {
      setMatchError("Terjadi kesalahan saat menghubungi layanan AI.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerateCoverLetter = async () => {
    setClError(null);
    setIsGenerating(true);

    const targetJob =
      clJobId !== "custom" ? jobs.find((j) => j.id === clJobId) || null : null;

    try {
      const res = await fetch("/api/ai/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cvText: cv.rawText,
          jobDescription: targetJob?.jobDescription || cv.jobDescription,
          position: targetJob?.role || cv.targetJobTitle,
          companyName: targetJob?.company || "Perusahaan Target",
          applicantName: profile.name,
          applicantEmail: profile.email,
          language,
          tone,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setClError(data.error || "Gagal membuat draf lamaran.");
        return;
      }

      setEmailSubject(data.subject || "");
      setCoverLetter(data.coverLetter || "");
      setClAiPowered(Boolean(data.aiPowered));

      addActivity({
        title: `Draf Lamaran Dibuat — ${targetJob?.company || "Target"}`,
        description: `Cover letter (${language === "id" ? "Indonesia" : "English"}) siap disalin.`,
        type: "cv",
      });
    } catch {
      setClError("Terjadi kesalahan saat menghubungi layanan AI.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!coverLetter) return;
    const fullText = emailSubject
      ? `Subject: ${emailSubject}\n\n${coverLetter}`
      : coverLetter;
    await navigator.clipboard.writeText(fullText);
    setCopied(true);
    toast({
      title: "Draf lamaran disalin",
      description: "Siap ditempel ke email atau portal lamaran HRD.",
      variant: "success",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTxt = () => {
    if (!coverLetter) return;
    const fullText = emailSubject
      ? `Subject: ${emailSubject}\n\n${coverLetter}`
      : coverLetter;
    const blob = new Blob([fullText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Lamaran_${profile.name.replace(/\s+/g, "_")}.txt`;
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
            CV PDF &amp; AI Job Matcher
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
            <Mail className="h-4 w-4 text-indigo-600" />
            Generator Email &amp; Cover Letter
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <FileText className="h-4 w-4 text-indigo-600" />
          <span>
            CV Utama: <strong className="text-slate-800">{cv.fileName}</strong>
          </span>
          <span>•</span>
          <span>Diperbarui {cv.lastUpdated}</span>
        </div>
      </div>

      {activeTab === "matcher" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: PDF Dropzone, Skills Summary & Job Description */}
          <div className="space-y-5 lg:col-span-7">
            {/* Step 1: Drag & Drop PDF CV Upload */}
            <Card>
              <CardHeader>
                <CardTitle>1. Upload &amp; Simpan CV Utama (PDF)</CardTitle>
                <CardDescription>
                  Unggah file CV PDF Anda sekali saja. Teks dan daftar skill
                  otomatis diekstrak dan disimpan ke profil Anda.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingFile(true);
                  }}
                  onDragLeave={() => setIsDraggingFile(false)}
                  onDrop={handleDropFile}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-all cursor-pointer",
                    isDraggingFile
                      ? "border-indigo-500 bg-indigo-50/70"
                      : "border-slate-200 bg-slate-50/60 hover:border-indigo-300 hover:bg-slate-50"
                  )}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.txt,.md,application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) processUploadedFile(file);
                      e.target.value = "";
                    }}
                  />
                  {isParsingPdf ? (
                    <>
                      <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
                      <p className="mt-2.5 text-sm font-semibold text-slate-900">
                        Mengekstrak teks PDF &amp; mendeteksi skill...
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Mohon tunggu sebentar
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        <FileUp className="h-5 w-5" />
                      </div>
                      <p className="mt-2.5 text-sm font-semibold text-slate-900">
                        Tarik &amp; lepas file CV PDF di sini, atau klik untuk memilih
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Mendukung PDF berbasis teks (.pdf), .txt, dan .md
                      </p>
                    </>
                  )}
                </div>

                {uploadStatus && (
                  <div
                    className={cn(
                      "flex items-start gap-2 rounded-xl border p-3 text-xs",
                      uploadStatus.type === "success"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-rose-200 bg-rose-50 text-rose-700"
                    )}
                  >
                    {uploadStatus.type === "success" ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                    )}
                    <span>{uploadStatus.message}</span>
                  </div>
                )}

                {/* Detected Skills Summary */}
                {profile.skills.length > 0 && (
                  <div className="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                    <p className="text-xs font-semibold text-slate-700">
                      Ringkasan Skill Terdeteksi dari CV ({profile.skills.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.skills.map((skill) => (
                        <Badge key={skill} variant="default">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-600">
                    Teks CV Tersimpan (dapat disunting langsung)
                  </label>
                  <Textarea
                    rows={7}
                    value={cv.rawText}
                    onChange={(e) =>
                      updateCV({
                        rawText: e.target.value,
                        lastUpdated: "Baru saja",
                      })
                    }
                    className="font-mono text-xs leading-relaxed"
                    placeholder="Teks hasil ekstraksi PDF CV akan muncul di sini..."
                  />
                </div>
              </CardContent>
            </Card>

            {/* Step 2: Job Description Input */}
            <Card>
              <CardHeader>
                <CardTitle>2. Pilih Lamaran atau Tempel Deskripsi Lowongan</CardTitle>
                <CardDescription>
                  Jika memilih lamaran dari Job Board, skor hasil AI otomatis
                  disimpan ke kartu lamaran tersebut.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700">
                      Hubungkan dengan Lamaran di Job Board
                    </label>
                    <Select
                      value={selectedApplicationId}
                      onChange={(e) => handleSelectApplication(e.target.value)}
                    >
                      <option value="custom">
                        — Lowongan Kustom (Paste Manual) —
                      </option>
                      {jobs.map((j) => (
                        <option key={j.id} value={j.id}>
                          {j.role} — {j.company}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700">
                      Judul Posisi Target
                    </label>
                    <Input
                      value={cv.targetJobTitle}
                      onChange={(e) =>
                        updateCV({ targetJobTitle: e.target.value })
                      }
                      placeholder="cth. Product Marketing Manager, Staff HR, Akuntan"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700">
                    Deskripsi Lowongan Kerja (Job Description)
                  </label>
                  <Textarea
                    rows={7}
                    value={cv.jobDescription}
                    onChange={(e) =>
                      updateCV({ jobDescription: e.target.value })
                    }
                    placeholder="Tempelkan persyaratan & tanggung jawab lowongan di sini..."
                  />
                </div>

                {matchError && (
                  <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
                    <span>{matchError}</span>
                  </div>
                )}

                <div className="flex justify-end pt-1">
                  <Button onClick={handleRunAnalysis} disabled={isAnalyzing}>
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Menganalisis dengan Gemini AI...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Analisis Kecocokan
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Circular Progress Score & Skill Gap Analysis */}
          <div className="space-y-5 lg:col-span-5">
            <Card className="sticky top-24">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <CardTitle>Hasil Analisis Kecocokan AI</CardTitle>
                    <CardDescription>
                      Perbandingan CV Anda dengan kualifikasi lowongan target.
                    </CardDescription>
                  </div>
                  {matchResult && (
                    <Badge
                      variant={matchResult.aiPowered ? "default" : "slate"}
                    >
                      {matchResult.aiPowered ? "Gemini 2.5 Flash" : "Mode Lokal"}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                {!matchResult ? (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 py-12 px-6 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <h4 className="mt-3 text-sm font-semibold text-slate-900">
                      Siap Menganalisis CV Anda
                    </h4>
                    <p className="mt-1 text-xs text-slate-500 max-w-xs">
                      Klik tombol <strong>Analisis Kecocokan</strong> untuk
                      melihat skor ATS, skill yang cocok, skill yang kurang,
                      serta 3 saran perbaikan konkret.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Circular Progress Gauge */}
                    <div className="flex flex-col sm:flex-row items-center gap-5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5">
                      <CircularScore score={matchResult.match_score} />
                      <div className="text-center sm:text-left space-y-1.5">
                        <Badge
                          variant={
                            matchResult.match_score >= 80
                              ? "emerald"
                              : matchResult.match_score >= 65
                                ? "default"
                                : "rose"
                          }
                        >
                          {matchResult.match_score >= 80
                            ? "Sangat Cocok"
                            : matchResult.match_score >= 65
                              ? "Cukup Cocok"
                              : "Perlu Penyesuaian"}
                        </Badge>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          <strong>{matchResult.matching_skills.length}</strong>{" "}
                          skill cocok dan{" "}
                          <strong>{matchResult.missing_skills.length}</strong>{" "}
                          kata kunci penting perlu ditambahkan.
                        </p>
                        {matchResult.savedToApplication && (
                          <p className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Skor tersimpan ke Job Board &amp; Supabase
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Matching Skills (Green) */}
                    <div className="space-y-2">
                      <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        Skill Sesuai ({matchResult.matching_skills.length})
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {matchResult.matching_skills.length === 0 ? (
                          <span className="text-xs text-slate-400">
                            Belum ada skill cocok terdeteksi.
                          </span>
                        ) : (
                          matchResult.matching_skills.map((skill) => (
                            <Badge key={skill} variant="emerald">
                              {skill}
                            </Badge>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Missing Skills (Red) */}
                    <div className="space-y-2">
                      <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
                        Skill Belum Ada di CV ({matchResult.missing_skills.length})
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {matchResult.missing_skills.length === 0 ? (
                          <span className="text-xs font-medium text-emerald-600">
                            Semua kata kunci utama sudah tercakup di CV Anda!
                          </span>
                        ) : (
                          matchResult.missing_skills.map((skill) => (
                            <Badge key={skill} variant="rose">
                              {skill}
                            </Badge>
                          ))
                        )}
                      </div>
                    </div>

                    {/* 3 Concrete Improvement Tips */}
                    <div className="space-y-2.5 border-t border-slate-100 pt-4">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        3 Saran Konkret Penyesuaian CV
                      </h4>
                      <ul className="space-y-2">
                        {matchResult.improvement_tips.map((tip, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 leading-relaxed"
                          >
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-bold text-indigo-700">
                              {i + 1}
                            </span>
                            <span>{tip}</span>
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
        /* Tab 2: Generator Email Lamaran & Cover Letter */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5 h-fit">
            <CardHeader>
              <CardTitle>Generator Email Lamaran &amp; Cover Letter</CardTitle>
              <CardDescription>
                Susun surat lamaran ke HRD secara otomatis berdasarkan isi CV
                utama dan posisi target.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">
                  Pilih Posisi dari Job Board
                </label>
                <Select
                  value={clJobId}
                  onChange={(e) => setClJobId(e.target.value)}
                >
                  {jobs.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.role} — {j.company}
                    </option>
                  ))}
                  <option value="custom">Posisi Target di CV Matcher</option>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">
                  Pilihan Bahasa
                </label>
                <Select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as "id" | "en")}
                >
                  <option value="id">Bahasa Indonesia</option>
                  <option value="en">Bahasa Inggris (English)</option>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">
                  Gaya Bahasa (Tone)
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
                  <option value="concise">Ringkas (Siap Kirim Email)</option>
                </Select>
              </div>

              {clError && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
                  <span>{clError}</span>
                </div>
              )}

              <Button
                className="w-full"
                onClick={handleGenerateCoverLetter}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menyusun Draf Lamaran...
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4" />
                    Buat Draf Lamaran
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle>Draf Email &amp; Cover Letter</CardTitle>
                  {clAiPowered !== null && (
                    <Badge variant={clAiPowered ? "default" : "slate"}>
                      {clAiPowered ? "Gemini 2.5 Flash" : "Template Lokal"}
                    </Badge>
                  )}
                </div>
                <CardDescription>
                  Sunting langsung subjek atau isi surat, lalu salin sekali klik.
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
                      Copy Teks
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
            <CardContent className="space-y-3.5">
              {coverLetter ? (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-600">
                      Subjek Email
                    </label>
                    <Input
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                      placeholder="Subjek email lamaran..."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-600">
                      Isi Email / Cover Letter
                    </label>
                    <Textarea
                      rows={15}
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      className="text-sm leading-relaxed"
                    />
                  </div>
                </>
              ) : (
                <div className="flex h-[350px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Mail className="h-5 w-5" />
                  </div>
                  <h4 className="mt-3 text-sm font-semibold text-slate-900">
                    Siap Menyusun Draf Email Lamaran
                  </h4>
                  <p className="mt-1 max-w-sm text-xs text-slate-500">
                    Pilih lamaran &amp; bahasa di sebelah kiri, lalu klik{" "}
                    <strong>Buat Draf Lamaran</strong> untuk menghasilkan email
                    HRD yang personal berbasis CV Anda.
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
