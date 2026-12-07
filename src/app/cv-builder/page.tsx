"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  FileCheck2,
  Loader2,
  RotateCcw,
  SkipForward,
  Sparkles,
  Wand2,
} from "lucide-react";
import {
  CVBuilderData,
  DEFAULT_CV_BUILDER_DATA,
} from "@/types/cv-builder";
import { formatCvToStructuredText } from "@/lib/cv/format-cv";
import { exportCvToPdf } from "@/lib/cv/export-pdf";
import { CVPreviewA4 } from "@/components/cv-builder/cv-preview-a4";
import { CVInlineEditor } from "@/components/cv-builder/cv-inline-editor";
import { useJobTrack } from "@/context/jobtrack-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

interface InterviewStep {
  id: string;
  shortLabel: string;
  question: string;
  helper: string;
  placeholder: string;
  optional?: boolean;
  isLanguageStep?: boolean;
}

const INTERVIEW_STEPS: InterviewStep[] = [
  {
    id: "role",
    shortLabel: "Posisi Target",
    question: "Profesi atau posisi kerja apa yang sedang ingin Anda lamar?",
    helper:
      "Sebutkan posisi spesifik atau bidang yang dituju agar AI dapat menyesuaikan nada dan kata kunci ATS CV Anda.",
    placeholder:
      "Contoh: Digital Marketing Specialist, Staff Keuangan, HR Generalist, UI/UX Designer, atau Admin Operasional...",
  },
  {
    id: "skills",
    shortLabel: "Keahlian",
    question:
      "Apa saja hard skill dan soft skill utama yang paling Anda kuasai?",
    helper:
      "Tulis keahlian teknis, software/tools yang biasa digunakan, serta kemampuan interpersonal Anda.",
    placeholder:
      "Contoh: Microsoft Excel, Analisis Data, Manajemen Proyek, Canva, Public Speaking, Negosiasi, Komunikasi Tim...",
  },
  {
    id: "experience",
    shortLabel: "Pengalaman",
    question:
      "Ceritakan pengalaman kerja, magang, organisasi, atau proyek yang pernah Anda kerjakan.",
    helper:
      "Sertakan nama perusahaan/organisasi, peran, periode, serta pencapaian atau dampak nyata yang dihasilkan (jika ada).",
    placeholder:
      "Contoh: Pernah magang sebagai Marketing Support di PT Sinar Karya (Jan–Jun 2025), membantu mengelola konten media sosial dan menaikkan engagement 30%...",
    optional: true,
  },
  {
    id: "education",
    shortLabel: "Pendidikan",
    question: "Apa riwayat pendidikan terakhir Anda?",
    helper:
      "Sebutkan nama kampus/sekolah, jurusan/program studi, tahun lulus, serta IPK atau prestasi jika ingin ditampilkan.",
    placeholder:
      "Contoh: S1 Manajemen Bisnis, Universitas Indonesia, lulus 2024, IPK 3.75 (Cum Laude)...",
    optional: true,
  },
  {
    id: "certifications",
    shortLabel: "Sertifikasi",
    question:
      "Apakah Anda memiliki sertifikasi, pelatihan, kursus, atau prestasi pendukung?",
    helper:
      "Opsional — jika belum ada, Anda bisa langsung klik tombol 'Lewati / Belum Ada'.",
    placeholder:
      "Contoh: Google Project Management Certificate (2024), Brevet Pajak A & B, Juara 2 Lomba Business Plan...",
    optional: true,
  },
  {
    id: "contact",
    shortLabel: "Kontak & Profil",
    question: "Tuliskan informasi kontak dan profil singkat Anda.",
    helper:
      "Masukkan nama lengkap, kota domisili, email, nomor HP, serta link LinkedIn / Portofolio / GitHub (jika ada).",
    placeholder:
      "Contoh: Budi Santoso, Bandung, budi.santoso@email.com, 0812-3456-7890, linkedin.com/in/budisantoso",
  },
  {
    id: "language",
    shortLabel: "Bahasa CV",
    question: "Pilih bahasa yang ingin digunakan untuk merakit draf CV Anda.",
    helper:
      "Setelah memilih bahasa, klik 'Rakit CV Sekarang' agar Gemini AI menyusun seluruh jawaban Anda menjadi CV ATS-friendly.",
    placeholder: "",
    isLanguageStep: true,
  },
];

const INTERVIEW_STORAGE_KEY = "jobtrack_ai_interview_v1";

export default function CVBuilderPage() {
  const { toast } = useToast();
  const { updateCV, updateProfile, addActivity } = useJobTrack();

  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [language, setLanguage] = useState<"id" | "en">("id");
  const [cvData, setCvData] = useState<CVBuilderData>(DEFAULT_CV_BUILDER_DATA);
  const [hasGeneratedOnce, setHasGeneratedOnce] = useState(false);

  // Follow-up AI Coach state
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [followUpState, setFollowUpState] = useState<{
    stepId: string;
    aiFeedback: string;
    question: string;
  } | null>(null);
  const [followUpAnswer, setFollowUpAnswer] = useState("");
  const [evaluatedSteps, setEvaluatedSteps] = useState<Record<string, boolean>>(
    {}
  );

  // Right panel view toggle & action states
  const [rightMode, setRightMode] = useState<"preview" | "edit">("preview");
  const [isAssembling, setIsAssembling] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isSavingMain, setIsSavingMain] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = localStorage.getItem(INTERVIEW_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.answers) setAnswers(parsed.answers);
          if (parsed.cvData?.personal) setCvData(parsed.cvData);
          if (parsed.language === "id" || parsed.language === "en") {
            setLanguage(parsed.language);
          }
          if (typeof parsed.hasGeneratedOnce === "boolean") {
            setHasGeneratedOnce(parsed.hasGeneratedOnce);
          }
        }
      } catch {
        // Ignore storage error
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        INTERVIEW_STORAGE_KEY,
        JSON.stringify({ answers, cvData, language, hasGeneratedOnce })
      );
    } catch {
      // Ignore quota error
    }
  }, [answers, cvData, language, hasGeneratedOnce, hydrated]);

  const currentStep = INTERVIEW_STEPS[stepIndex];
  const currentAnswer = answers[currentStep.id] || "";
  const progressPct = Math.round(
    ((stepIndex + 1) / INTERVIEW_STEPS.length) * 100
  );

  const showToast = (msg: string) => {
    setBanner(msg);
    toast({ title: msg, variant: "success" });
    setTimeout(() => setBanner(null), 4000);
  };

  const goToNextStep = () => {
    setFollowUpState(null);
    setFollowUpAnswer("");
    if (stepIndex < INTERVIEW_STEPS.length - 1) {
      setStepIndex((i) => i + 1);
    }
  };

  const handleNextOrEvaluate = async () => {
    if (currentStep.isLanguageStep) {
      await handleAssembleCv();
      return;
    }

    const trimmed = currentAnswer.trim();
    if (!trimmed) {
      goToNextStep();
      return;
    }

    // Only ask at most 1 follow-up on substantive steps (role, skills, experience)
    const shouldEvaluate =
      !evaluatedSteps[currentStep.id] &&
      ["role", "skills", "experience"].includes(currentStep.id);

    if (!shouldEvaluate) {
      goToNextStep();
      return;
    }

    setIsEvaluating(true);
    try {
      const res = await fetch("/api/ai/cv-interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "evaluate_answer",
          stepId: currentStep.id,
          question: currentStep.question,
          answer: trimmed,
          targetRole: answers.role || "",
        }),
      });
      const json = await res.json();
      setEvaluatedSteps((prev) => ({ ...prev, [currentStep.id]: true }));

      if (res.ok && json.needsFollowUp && json.followUpQuestion) {
        setFollowUpState({
          stepId: currentStep.id,
          aiFeedback: json.aiFeedback || "Bagus! Mari kita pertajam sedikit.",
          question: json.followUpQuestion,
        });
        return;
      }
      goToNextStep();
    } catch {
      goToNextStep();
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleSubmitFollowUp = () => {
    if (followUpAnswer.trim()) {
      setAnswers((prev) => ({
        ...prev,
        [currentStep.id]: `${(prev[currentStep.id] || "").trim()}\n${followUpAnswer.trim()}`,
      }));
    }
    goToNextStep();
  };

  const handleSkipStep = () => {
    setFollowUpState(null);
    setFollowUpAnswer("");
    setAnswers((prev) => ({ ...prev, [currentStep.id]: "" }));
    goToNextStep();
  };

  const handleAssembleCv = async () => {
    setIsAssembling(true);
    try {
      const res = await fetch("/api/ai/cv-interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "assemble_cv",
          answers,
          language,
        }),
      });
      const json = await res.json();
      if (res.ok && json.cvData) {
        setCvData(json.cvData);
        setHasGeneratedOnce(true);
        setRightMode("preview");
        showToast(
          json.aiPowered
            ? "Draf CV ATS-friendly berhasil dirakit oleh Gemini 2.5 Flash!"
            : "Draf CV berhasil diperbarui dari jawaban wawancara Anda."
        );
      }
    } finally {
      setIsAssembling(false);
    }
  };

  const handleDownloadPdf = async () => {
    setIsExportingPdf(true);
    try {
      await exportCvToPdf(cvData, language);
      showToast("File PDF CV berhasil diunduh.");
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleUseAsMainCv = async () => {
    setIsSavingMain(true);
    try {
      const structuredText = formatCvToStructuredText(cvData);
      const allSkills = [...cvData.hardSkills, ...cvData.softSkills];
      const safeName = (cvData.personal.fullName.trim() || "Profesional")
        .replace(/[^a-zA-Z0-9\s]/g, "")
        .trim()
        .replace(/\s+/g, "_");
      const fileName = `CV_${safeName || "Profesional"}.pdf`;

      const res = await fetch("/api/cv/save-main", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cvText: structuredText,
          fullName: cvData.personal.fullName.trim(),
          targetRole: cvData.personal.targetRole.trim(),
          extractedSkills: allSkills,
        }),
      });
      const json = await res.json();

      updateCV({
        fileName,
        lastUpdated: "Baru saja",
        rawText: structuredText,
        targetJobTitle: cvData.personal.targetRole.trim() || undefined,
      });

      if (allSkills.length > 0) {
        updateProfile({
          skills: allSkills,
          ...(cvData.personal.fullName.trim()
            ? { name: cvData.personal.fullName.trim() }
            : {}),
          ...(cvData.personal.targetRole.trim()
            ? { targetRole: cvData.personal.targetRole.trim() }
            : {}),
        });
      }

      addActivity({
        title: "CV Utama Disimpan dari Guided AI Interview",
        description: `${fileName} siap langsung digunakan di CV & AI Matcher.`,
        type: "cv",
      });

      showToast(
        json.savedToSupabase
          ? "CV berhasil disimpan ke tabel profiles Supabase sebagai CV Utama!"
          : "CV berhasil ditetapkan sebagai CV Utama dan siap dipakai di Job Matcher."
      );
    } finally {
      setIsSavingMain(false);
    }
  };

  const handleRestartInterview = () => {
    setStepIndex(0);
    setAnswers({});
    setEvaluatedSteps({});
    setFollowUpState(null);
    setFollowUpAnswer("");
    showToast("Sesi wawancara AI dimulai ulang dari Pertanyaan 1.");
  };

  const answeredCount = INTERVIEW_STEPS.filter(
    (s) => !s.isLanguageStep && Boolean((answers[s.id] || "").trim())
  ).length;

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="default" className="gap-1.5 py-1 px-3">
            <Bot className="h-3.5 w-3.5" />
            Guided AI Interview
          </Badge>
          <span className="text-xs text-slate-500">
            {answeredCount} dari 6 topik sudah dijawab
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleRestartInterview}
            className="text-slate-500"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Ulangi Wawancara
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAssembleCv}
            disabled={isAssembling}
          >
            {isAssembling ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="h-4 w-4 text-indigo-600" />
            )}
            Generate / Perbarui CV
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleUseAsMainCv}
            disabled={isSavingMain}
          >
            {isSavingMain ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileCheck2 className="h-4 w-4 text-emerald-600" />
            )}
            Gunakan Sebagai CV Utama
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleDownloadPdf}
            disabled={isExportingPdf}
          >
            {isExportingPdf ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Download PDF
          </Button>
        </div>
      </div>

      {/* Feedback Banner */}
      {banner && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{banner}</span>
        </div>
      )}

      {/* Main Split-Screen: Left Guided Interview | Right A4 Preview & Direct Edit */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        {/* LEFT COLUMN: Step-by-Step Guided AI Interview */}
        <div className="space-y-4 xl:col-span-6">
          <Card className="overflow-hidden">
            <CardHeader className="border-b border-slate-100 bg-slate-50/60 pb-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                  Pertanyaan {stepIndex + 1} dari {INTERVIEW_STEPS.length}
                </span>
                <span className="text-xs font-medium text-slate-500 tabular-nums">
                  {progressPct}%
                </span>
              </div>
              <Progress value={progressPct} className="mt-2 h-1.5" />

              {/* Step Pills for quick navigation */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {INTERVIEW_STEPS.map((step, idx) => {
                  const isCurrent = idx === stepIndex;
                  const isFilled =
                    step.isLanguageStep
                      ? hasGeneratedOnce
                      : Boolean((answers[step.id] || "").trim());
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => {
                        setFollowUpState(null);
                        setFollowUpAnswer("");
                        setStepIndex(idx);
                      }}
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer",
                        isCurrent
                          ? "bg-indigo-600 text-white"
                          : isFilled
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/70"
                            : "bg-white text-slate-500 border border-slate-200 hover:text-slate-800"
                      )}
                    >
                      {idx + 1}. {step.shortLabel}
                    </button>
                  );
                })}
              </div>
            </CardHeader>

            <CardContent className="p-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep.id}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5"
                >
                  {/* AI Interviewer Bubble */}
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <div className="space-y-1">
                      <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 leading-snug">
                        {currentStep.question}
                      </h2>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {currentStep.helper}
                      </p>
                    </div>
                  </div>

                  {/* Step 7: Language Confirmation Cards OR Textarea Input */}
                  {currentStep.isLanguageStep ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setLanguage("id")}
                        className={cn(
                          "rounded-xl border p-4 text-left transition-all cursor-pointer",
                          language === "id"
                            ? "border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/20"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        )}
                      >
                        <p className="text-sm font-bold text-slate-900">
                          Bahasa Indonesia
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Cocok untuk perusahaan lokal, BUMN, dan startup Indonesia.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setLanguage("en")}
                        className={cn(
                          "rounded-xl border p-4 text-left transition-all cursor-pointer",
                          language === "en"
                            ? "border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/20"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        )}
                      >
                        <p className="text-sm font-bold text-slate-900">
                          Bahasa Inggris (English)
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Cocok untuk perusahaan multinasional &amp; kerja remote global.
                        </p>
                      </button>
                    </div>
                  ) : (
                    <Textarea
                      rows={5}
                      placeholder={currentStep.placeholder}
                      value={currentAnswer}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [currentStep.id]: e.target.value,
                        }))
                      }
                      className="text-sm leading-relaxed"
                    />
                  )}

                  {/* AI Follow-up Card (appears if answer was too general) */}
                  {followUpState && followUpState.stepId === currentStep.id && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4"
                    >
                      <div className="flex items-start gap-2.5">
                        <Bot className="h-4 w-4 shrink-0 mt-0.5 text-indigo-600" />
                        <div className="space-y-1 text-xs">
                          <p className="font-semibold text-indigo-900">
                            {followUpState.aiFeedback}
                          </p>
                          <p className="text-indigo-800 leading-relaxed">
                            {followUpState.question}
                          </p>
                        </div>
                      </div>
                      <Textarea
                        rows={3}
                        placeholder="Tambahkan detail pendukung di sini (opsional)..."
                        value={followUpAnswer}
                        onChange={(e) => setFollowUpAnswer(e.target.value)}
                        className="bg-white text-xs"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={goToNextStep}
                        >
                          Lewati Lanjutan
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleSubmitFollowUp}
                        >
                          Tambahkan &amp; Lanjut
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </motion.div>
                  )}

                  {/* Step Navigation Footer */}
                  {!followUpState && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={stepIndex === 0}
                        onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Sebelumnya
                      </Button>

                      <div className="flex items-center gap-2">
                        {!currentStep.isLanguageStep && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleSkipStep}
                            disabled={isEvaluating}
                          >
                            <SkipForward className="h-3.5 w-3.5" />
                            Lewati / Belum Ada
                          </Button>
                        )}

                        <Button
                          type="button"
                          onClick={handleNextOrEvaluate}
                          disabled={isEvaluating || isAssembling}
                        >
                          {isEvaluating ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              AI Mengecek...
                            </>
                          ) : isAssembling ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Merakit CV...
                            </>
                          ) : currentStep.isLanguageStep ? (
                            <>
                              <Sparkles className="h-4 w-4" />
                              Rakit CV Sekarang
                            </>
                          ) : (
                            <>
                              Lanjut
                              <ArrowRight className="h-4 w-4" />
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </CardContent>
          </Card>

          {/* Compact Summary of Collected Answers */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Ringkasan Jawaban Anda</CardTitle>
              <CardDescription className="text-xs">
                Klik langkah mana saja di atas untuk mengubah jawaban sebelum
                merakit ulang CV.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {INTERVIEW_STEPS.filter((s) => !s.isLanguageStep).map((step) => {
                const val = (answers[step.id] || "").trim();
                return (
                  <div
                    key={step.id}
                    className="flex items-start justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-slate-700 shrink-0 w-28">
                      {step.shortLabel}
                    </span>
                    <span
                      className={cn(
                        "flex-1 line-clamp-2",
                        val ? "text-slate-600" : "italic text-slate-400"
                      )}
                    >
                      {val || "Belum diisi / Dilewati"}
                    </span>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN: Live Preview A4 + Inline Edit Toggle */}
        <div className="xl:col-span-6 xl:sticky xl:top-20 space-y-3">
          <div className="flex items-center justify-between px-1">
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs">
              <button
                type="button"
                onClick={() => setRightMode("preview")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  rightMode === "preview"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                <Eye className="h-3.5 w-3.5" />
                Pratinjau A4
              </button>
              <button
                type="button"
                onClick={() => setRightMode("edit")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  rightMode === "edit"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit Langsung CV
              </button>
            </div>

            <Badge variant="emerald" className="text-[11px]">
              ATS-Friendly A4
            </Badge>
          </div>

          {rightMode === "preview" ? (
            <CVPreviewA4 data={cvData} language={language} />
          ) : (
            <CVInlineEditor data={cvData} onChange={setCvData} />
          )}
        </div>
      </div>
    </div>
  );
}
