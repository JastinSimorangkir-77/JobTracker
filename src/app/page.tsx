"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Briefcase,
  CheckCircle2,
  FilePenLine,
  KanbanSquare,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type PreviewTab = "kanban" | "matcher" | "builder";

export default function LandingPage() {
  const [previewTab, setPreviewTab] = useState<PreviewTab>("kanban");

  return (
    <div className="min-h-screen flex flex-col text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/25">
              <Briefcase className="h-4.5 w-4.5" />
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900">
              JobTrack
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#preview" className="hover:text-slate-900 transition-colors">
              Pratinjau Interaktif
            </a>
            <a href="#fitur" className="hover:text-slate-900 transition-colors">
              Fitur Unggulan
            </a>
            <a href="#alur" className="hover:text-slate-900 transition-colors">
              Cara Kerja
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Masuk
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm" className="gap-1.5">
                Mulai Gratis
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-dot-pattern pt-16 pb-20 sm:pt-24 sm:pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-3xl space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/90 px-3.5 py-1 text-xs font-semibold text-indigo-700 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              Didukung Google Gemini 2.5 Flash &amp; Supabase
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[56px] lg:leading-[1.1]">
              Lacak Lamaran Kerja &amp;{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-emerald-500 bg-clip-text text-transparent">
                Lolos ATS Lebih Cepat
              </span>
            </h1>

            <p className="mx-auto max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
              Workspace karier modern untuk <strong>semua profesi</strong>.
              Atur seluruh lamaran dengan papan Kanban drag-and-drop, analisis
              kecocokan CV terhadap lowongan dengan AI, hingga bangun CV
              ATS-friendly lewat wawancara interaktif.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href="/login">
                <Button size="lg" className="h-11 px-6 text-sm gap-2 shadow-md shadow-indigo-600/20">
                  Coba Demo / Mulai Gratis
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline" size="lg" className="h-11 px-6 text-sm bg-white">
                  Buka Dashboard
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-3 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Lintas Profesi &amp; Industri
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Ekspor PDF A4 ATS-Friendly
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Database Aman (Supabase RLS)
              </span>
            </div>
          </motion.div>

          {/* Interactive Browser Preview */}
          <motion.div
            id="preview"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-14 max-w-5xl"
          >
            {/* Preview Switcher Tabs */}
            <div className="mb-4 inline-flex flex-wrap justify-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white/90 p-1.5 shadow-xs backdrop-blur-sm">
              {[
                {
                  id: "kanban" as const,
                  label: "Kanban Job Board",
                  icon: KanbanSquare,
                },
                {
                  id: "matcher" as const,
                  label: "AI CV & Job Matcher",
                  icon: Sparkles,
                },
                {
                  id: "builder" as const,
                  label: "Guided AI CV Builder",
                  icon: FilePenLine,
                },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = previewTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPreviewTab(tab.id)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer",
                      active
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Browser Mockup Frame */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xl shadow-slate-900/10 text-left">
              {/* Window Bar */}
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/90 px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="rounded-md border border-slate-200/80 bg-white px-3 py-0.5 text-[11px] font-medium text-slate-500">
                  jobtrack.app /{" "}
                  {previewTab === "kanban"
                    ? "job-board"
                    : previewTab === "matcher"
                      ? "cv-matcher"
                      : "cv-builder"}
                </div>
                <div className="w-12" />
              </div>

              {/* Dynamic Preview Content */}
              <div className="bg-slate-50/60 p-5 sm:p-7">
                {previewTab === "kanban" && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {[
                      {
                        title: "Applied",
                        dot: "bg-indigo-600",
                        cards: [
                          {
                            role: "Financial Analyst",
                            company: "Nusantara Capital",
                            match: "91% Match",
                            salary: "Rp 18jt - 24jt",
                          },
                          {
                            role: "UI/UX Designer",
                            company: "Kreasi Studio",
                            match: "86% Match",
                            salary: "Rp 14jt - 19jt",
                          },
                        ],
                      },
                      {
                        title: "Psikotes & Interview",
                        dot: "bg-amber-500",
                        cards: [
                          {
                            role: "HR Business Partner",
                            company: "Sinar Digital Group",
                            match: "88% Match",
                            salary: "Rp 20jt - 26jt",
                          },
                        ],
                      },
                      {
                        title: "Offering",
                        dot: "bg-emerald-500",
                        cards: [
                          {
                            role: "Product Marketing Manager",
                            company: "BrandPulse Media",
                            match: "94% Match",
                            salary: "Rp 22jt - 28jt",
                          },
                        ],
                      },
                    ].map((col) => (
                      <div
                        key={col.title}
                        className="rounded-xl border border-slate-200/80 bg-slate-100/70 p-3 space-y-2.5"
                      >
                        <div className="flex items-center gap-2 px-1">
                          <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                          <span className="text-xs font-bold text-slate-800">
                            {col.title}
                          </span>
                          <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            {col.cards.length}
                          </span>
                        </div>
                        {col.cards.map((c) => (
                          <div
                            key={c.role}
                            className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-2"
                          >
                            <div>
                              <p className="text-xs font-bold text-slate-900">
                                {c.role}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {c.company}
                              </p>
                            </div>
                            <div className="flex items-center justify-between pt-1">
                              <Badge variant="emerald" className="text-[10px]">
                                {c.match}
                              </Badge>
                              <span className="text-[11px] font-medium text-slate-600">
                                {c.salary}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}

                {previewTab === "matcher" && (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-12 items-center">
                    <div className="md:col-span-5 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-center">
                      <div className="flex h-28 w-28 items-center justify-center rounded-full border-[8px] border-emerald-500 bg-emerald-50/40">
                        <div>
                          <p className="text-2xl font-extrabold text-emerald-600">
                            92%
                          </p>
                          <p className="text-[10px] font-semibold uppercase text-slate-400">
                            ATS Match
                          </p>
                        </div>
                      </div>
                      <p className="mt-3 text-xs font-semibold text-slate-900">
                        Sangat Cocok dengan Lowongan Target
                      </p>
                    </div>
                    <div className="md:col-span-7 space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
                      <div>
                        <p className="text-[11px] font-bold uppercase text-slate-400">
                          Skill Cocok (Terdeteksi di CV)
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {[
                            "Project Management",
                            "Campaign Strategy",
                            "Data Analysis",
                            "Budgeting",
                            "CRM",
                          ].map((s) => (
                            <Badge key={s} variant="emerald">
                              {s}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div className="pt-2">
                        <p className="text-[11px] font-bold uppercase text-slate-400">
                          Skill Belum Ada (Perlu Ditambahkan)
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {["Google Analytics 4", "A/B Testing"].map((s) => (
                            <Badge key={s} variant="rose">
                              {s}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {previewTab === "builder" && (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
                    <div className="md:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600">
                        <Bot className="h-4 w-4" />
                        Pertanyaan 3 dari 7 — Guided AI Interview
                      </div>
                      <p className="text-sm font-bold text-slate-900">
                        Ceritakan pengalaman kerja, magang, atau proyek yang
                        pernah Anda kerjakan beserta dampaknya.
                      </p>
                      <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-xs text-indigo-900">
                        <strong>AI Follow-up:</strong> Bagus! Kira-kira berapa
                        persen peningkatan atau target yang berhasil Anda capai
                        di proyek tersebut?
                      </div>
                    </div>
                    <div className="md:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">
                          NADIA KUSUMA
                        </span>
                        <Badge variant="emerald" className="text-[10px]">
                          Live A4 PDF
                        </Badge>
                      </div>
                      <p className="text-[11px] font-medium text-indigo-600">
                        Product Marketing Manager
                      </p>
                      <div className="border-t border-slate-200 pt-2 text-[11px] text-slate-600 space-y-1">
                        <p className="font-bold text-slate-800">
                          RINGKASAN PROFESIONAL
                        </p>
                        <p>
                          Profesional pemasaran &amp; operasional dengan rekam
                          jejak meningkatkan akuisisi pelanggan 32% dan efisiensi
                          anggaran 20%...
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="fitur" className="bg-white py-20 border-t border-slate-200/80">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="default">Fitur Lengkap</Badge>
            <h2 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Semua yang Anda Butuhkan untuk Menembus Tahap Offering
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-500">
              Dirancang dengan standar estetika modern agar proses melamar kerja
              terasa terstruktur, tenang, dan terukur.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: KanbanSquare,
                title: "Kanban 6 Tahap",
                desc: "Geser lamaran dari Wishlist, Applied, Psikotes/Tes, Interview, Offering, hingga Ditolak dengan drag-and-drop mulus.",
              },
              {
                icon: Sparkles,
                title: "AI CV & Job Matcher",
                desc: "Unggah PDF CV sekali saja, cocokkan otomatis dengan deskripsi lowongan, dan dapatkan skor ATS + saran perbaikan.",
              },
              {
                icon: FilePenLine,
                title: "Guided AI CV Builder",
                desc: "Cukup jawab 7 pertanyaan AI satu per satu untuk merakit CV profesional ATS-friendly dan mengunduhnya sebagai PDF A4.",
              },
              {
                icon: BarChart3,
                title: "Analitik & Pengingat",
                desc: "Pantau tingkat panggilan interview lewat grafik mingguan dan pengingat otomatis follow-up lamaran > 7 hari.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6 transition-all hover:bg-white hover:shadow-md"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works + Bottom CTA */}
      <section id="alur" className="py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="rounded-3xl border border-indigo-200/70 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-8 sm:p-12 text-center text-white shadow-xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-2xl sm:text-3xl font-bold tracking-tight">
              Siap Mengelola Karier Anda Secara Profesional?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 leading-relaxed">
              Mulai gratis sekarang—data lamaran dan CV Anda tersimpan aman per
              akun dengan Row Level Security di Supabase.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link href="/register">
                <Button size="lg" className="bg-indigo-500 hover:bg-indigo-400 text-white gap-2">
                  Daftar Gratis Sekarang
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-slate-700 bg-slate-800/80 text-white hover:bg-slate-800 hover:text-white"
                >
                  Masuk ke Akun
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200/80 bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-2 px-4 sm:px-6 text-xs text-slate-500">
          <span>© 2026 JobTrack. Built with Next.js, Supabase &amp; Gemini AI.</span>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hover:text-slate-900">
              Masuk
            </Link>
            <Link href="/register" className="hover:text-slate-900">
              Daftar
            </Link>
            <Link href="/dashboard" className="hover:text-slate-900">
              Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
