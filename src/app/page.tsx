"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  Check,
  ExternalLink,
  FileText,
  KanbanSquare,
  Search,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PreviewTab = "kanban" | "matcher" | "builder";

export default function LandingPage() {
  const [previewTab, setPreviewTab] = useState<PreviewTab>("kanban");

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-950 selection:bg-indigo-100 selection:text-indigo-900">
      {/* Minimalist Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white">
              <Briefcase className="h-4 w-4" />
            </div>
            <span className="text-[15px] font-bold tracking-tight text-slate-950">
              JobTrack
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#pratinjau"
              className="hover:text-slate-950 transition-colors"
            >
              Pratinjau
            </a>
            <a href="#fitur" className="hover:text-slate-950 transition-colors">
              Fitur
            </a>
            <a
              href="#cara-kerja"
              className="hover:text-slate-950 transition-colors"
            >
              Cara Kerja
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button
                variant="ghost"
                size="sm"
                className="text-slate-700 hover:text-slate-950"
              >
                Masuk
              </Button>
            </Link>
            <Link href="/register">
              <Button
                size="sm"
                className="bg-zinc-900 hover:bg-zinc-800 text-white"
              >
                Daftar
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="border-b border-slate-200/80 bg-[#FAFAFA] pt-16 pb-20 sm:pt-24 sm:pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-3xl text-center"
          >
            <p className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
              Pelacak Lamaran &amp; Asisten CV untuk Semua Profesi
            </p>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-[52px] lg:leading-[1.12]">
              Rapikan proses melamar kerja, tanpa spreadsheet yang berantakan.
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 leading-relaxed sm:text-[17px]">
              Pantau setiap tahap lamaran di papan Kanban, ukur kecocokan CV
              terhadap deskripsi lowongan, dan susun CV ATS-friendly dari satu
              tempat.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/register">
                <Button
                  size="lg"
                  className="h-11 px-6 bg-indigo-600 hover:bg-indigo-700 text-white gap-2"
                >
                  Daftar Gratis
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  variant="outline"
                  size="lg"
                  className="h-11 px-6 bg-white border-slate-300 text-slate-800 hover:bg-slate-50"
                >
                  Masuk
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Live Interactive Product Preview */}
          <motion.div
            id="pratinjau"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.1,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mx-auto mt-14 max-w-5xl"
          >
            {/* Interactive Tabs */}
            <div className="mb-3 flex flex-wrap items-center justify-center gap-1.5">
              {[
                { id: "kanban" as const, label: "Papan Kanban" },
                { id: "matcher" as const, label: "Skor Kecocokan CV" },
                { id: "builder" as const, label: "AI CV Builder" },
              ].map((tab) => {
                const active = previewTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPreviewTab(tab.id)}
                    className={cn(
                      "rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                      active
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950"
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Clean Application Window Frame */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.06)]">
              <div className="flex items-center justify-between border-b border-slate-200/80 bg-[#FAFAFA] px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                </div>
                <span className="text-[11px] font-medium text-slate-500">
                  jobtrack /{" "}
                  {previewTab === "kanban"
                    ? "job-board"
                    : previewTab === "matcher"
                      ? "cv-matcher"
                      : "cv-builder"}
                </span>
                <span className="w-10" />
              </div>

              <div className="p-5 sm:p-7 bg-white">
                {previewTab === "kanban" && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {[
                      {
                        label: "Applied",
                        count: 2,
                        dot: "bg-indigo-600",
                        items: [
                          {
                            initials: "NC",
                            bg: "bg-slate-900",
                            role: "Financial Analyst",
                            company: "Nusantara Capital",
                            salary: "Rp 18jt – 24jt",
                            score: "91%",
                          },
                          {
                            initials: "KS",
                            bg: "bg-indigo-600",
                            role: "UI/UX Designer",
                            company: "Kreasi Studio",
                            salary: "Rp 14jt – 19jt",
                            score: "86%",
                          },
                        ],
                      },
                      {
                        label: "Psikotes & Interview",
                        count: 2,
                        dot: "bg-amber-500",
                        items: [
                          {
                            initials: "LF",
                            bg: "bg-sky-600",
                            role: "Operations Lead",
                            company: "LogiFast Indonesia",
                            salary: "Rp 19jt – 25jt",
                            score: "82%",
                          },
                          {
                            initials: "SD",
                            bg: "bg-emerald-600",
                            role: "HR Business Partner",
                            company: "Sinar Digital Group",
                            salary: "Rp 20jt – 26jt",
                            score: "88%",
                          },
                        ],
                      },
                      {
                        label: "Offering",
                        count: 1,
                        dot: "bg-emerald-500",
                        items: [
                          {
                            initials: "BP",
                            bg: "bg-zinc-800",
                            role: "Product Marketing Manager",
                            company: "BrandPulse Media",
                            salary: "Rp 22jt – 28jt",
                            score: "94%",
                          },
                        ],
                      },
                    ].map((col) => (
                      <div
                        key={col.label}
                        className="rounded-xl border border-slate-200/80 bg-[#FAFAFA] p-3 space-y-2.5"
                      >
                        <div className="flex items-center justify-between px-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-2 w-2 rounded-full ${col.dot}`}
                            />
                            <span className="text-xs font-semibold text-slate-900">
                              {col.label}
                            </span>
                          </div>
                          <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                            {col.count}
                          </span>
                        </div>
                        {col.items.map((item) => (
                          <div
                            key={item.role}
                            className="rounded-lg border border-slate-200 bg-white p-3 space-y-2.5"
                          >
                            <div className="flex items-center gap-2.5">
                              <div
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[10px] font-bold text-white ${item.bg}`}
                              >
                                {item.initials}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-slate-950">
                                  {item.role}
                                </p>
                                <p className="truncate text-[11px] text-slate-500">
                                  {item.company}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[11px]">
                              <span className="font-medium text-slate-600">
                                {item.salary}
                              </span>
                              <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 tabular-nums">
                                {item.score}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}

                {previewTab === "matcher" && (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-12 items-center">
                    <div className="md:col-span-4 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-[#FAFAFA] p-6 text-center">
                      <div className="flex h-24 w-24 items-center justify-center rounded-full border-[7px] border-emerald-500 bg-white">
                        <span className="text-2xl font-bold tracking-tight text-slate-950 tabular-nums">
                          91%
                        </span>
                      </div>
                      <p className="mt-3 text-xs font-semibold text-slate-900">
                        Kecocokan Sangat Baik
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Product Marketing Manager
                      </p>
                    </div>
                    <div className="md:col-span-8 space-y-4">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          Keahlian Terpenuhi di CV
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {[
                            "Campaign Strategy",
                            "Data Analysis",
                            "Budgeting",
                            "CRM",
                            "Project Management",
                          ].map((s) => (
                            <span
                              key={s}
                              className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="border-t border-slate-100 pt-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          Kata Kunci yang Perlu Ditambahkan
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {["Google Analytics 4", "A/B Testing"].map((s) => (
                            <span
                              key={s}
                              className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {previewTab === "builder" && (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
                    <div className="md:col-span-6 rounded-xl border border-slate-200 bg-[#FAFAFA] p-5 space-y-3">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                        <span>Pertanyaan 3 dari 7</span>
                        <span className="text-indigo-600">Guided Interview</span>
                      </div>
                      <p className="text-sm font-semibold text-slate-950 leading-snug">
                        Ceritakan pengalaman kerja, magang, atau proyek yang
                        pernah Anda tangani beserta dampaknya.
                      </p>
                      <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-600">
                        &ldquo;Mengelola kampanye peluncuran produk Q4 bersama
                        tim desain dan sales.&rdquo;
                      </div>
                      <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 p-3 text-xs text-indigo-950">
                        <span className="font-semibold">Pertanyaan penguat:</span>{" "}
                        Berapa persen peningkatan penjualan atau jangkauan yang
                        berhasil dicapai dari kampanye tersebut?
                      </div>
                    </div>
                    <div className="md:col-span-6 rounded-xl border border-slate-200 bg-white p-5 space-y-2.5">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                        <div>
                          <p className="text-sm font-bold text-slate-950">
                            NADIA KUSUMA
                          </p>
                          <p className="text-[11px] font-medium text-indigo-600">
                            Product Marketing Manager
                          </p>
                        </div>
                        <span className="rounded border border-slate-200 bg-[#FAFAFA] px-2 py-0.5 text-[10px] font-medium text-slate-600">
                          PDF A4
                        </span>
                      </div>
                      <div className="space-y-1.5 text-[11px] text-slate-600">
                        <p className="font-bold tracking-wider text-slate-900">
                          PENGALAMAN KERJA
                        </p>
                        <ul className="list-disc pl-4 space-y-1">
                          <li>
                            Memimpin eksekusi kampanye peluncuran produk Q4 yang
                            meningkatkan akuisisi pelanggan sebesar 32%.
                          </li>
                          <li>
                            Mengoptimalkan alokasi anggaran pemasaran lintas
                            kanal hingga 20% lebih efisien.
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Bento Grid: 4 Core Features with Real UI Snippets */}
      <section id="fitur" className="py-20 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Fitur Utama
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Dirancang mengikuti alur nyata pencari kerja.
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Dari menyusun CV, mencari lowongan yang tepat, sampai memantau
              tahap interview—semuanya saling terhubung.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Bento 1 (Wide): Pelacakan Kanban */}
            <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#FAFAFA] p-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <KanbanSquare className="h-4 w-4 text-indigo-600" />
                  Pelacakan Kanban 6 Tahap
                </div>
                <h3 className="mt-2 text-lg font-bold tracking-tight text-slate-950">
                  Geser status lamaran dari Wishlist hingga Offering.
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Pindahkan kartu lamaran dengan drag-and-drop, simpan catatan
                  HRD, dan dapatkan pengingat otomatis bila lamaran lewat 7 hari
                  tanpa kabar.
                </p>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-2.5">
                {[
                  { stage: "Applied", badge: "3", color: "bg-indigo-600" },
                  { stage: "Psikotes / Tes", badge: "1", color: "bg-sky-500" },
                  { stage: "Interview", badge: "2", color: "bg-amber-500" },
                ].map((s) => (
                  <div
                    key={s.stage}
                    className="rounded-xl border border-slate-200 bg-white p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className={`h-2 w-2 rounded-full ${s.color}`} />
                      <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                        {s.badge}
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-semibold text-slate-900">
                      {s.stage}
                    </p>
                    <div className="mt-2 h-1.5 w-3/4 rounded bg-slate-100" />
                    <div className="mt-1.5 h-1.5 w-1/2 rounded bg-slate-100" />
                  </div>
                ))}
              </div>
            </div>

            {/* Bento 2 (Narrow): AI Guided CV Builder */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#FAFAFA] p-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <FileText className="h-4 w-4 text-indigo-600" />
                  AI Guided CV Builder
                </div>
                <h3 className="mt-2 text-lg font-bold tracking-tight text-slate-950">
                  Susun CV ATS-friendly lewat wawancara singkat.
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Jawab 7 pertanyaan bertahap, biarkan AI merapikan kalimat
                  pencapaian Anda, lalu unduh langsung sebagai PDF A4.
                </p>
              </div>
              <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-semibold text-slate-800">
                    CV_Nadia_Kusuma.pdf
                  </span>
                  <span className="text-emerald-600 font-medium">Siap Unduh</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full w-full rounded-full bg-indigo-600" />
                </div>
                <p className="text-[11px] text-slate-500">
                  Format satu kolom, teks dapat diseleksi, ramah sistem ATS.
                </p>
              </div>
            </div>

            {/* Bento 3 (Narrow): Analisis Kecocokan Lowongan */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#FAFAFA] p-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <Sparkles className="h-4 w-4 text-indigo-600" />
                  Analisis Kecocokan Lowongan
                </div>
                <h3 className="mt-2 text-lg font-bold tracking-tight text-slate-950">
                  Tahu celah CV sebelum mengirim lamaran.
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Unggah PDF CV sekali saja, lalu bandingkan dengan deskripsi
                  lowongan mana pun untuk melihat skor, skill kurang, dan draf
                  email HRD.
                </p>
              </div>
              <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900">
                    Skor Kecocokan
                  </span>
                  <span className="text-sm font-bold text-emerald-600 tabular-nums">
                    89 / 100
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                    <Check className="h-3 w-3" /> Excel
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                    <Check className="h-3 w-3" /> Budgeting
                  </span>
                  <span className="rounded bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700">
                    + SAP ERP
                  </span>
                </div>
              </div>
            </div>

            {/* Bento 4 (Wide): Pencari Lowongan LinkedIn */}
            <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#FAFAFA] p-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <Search className="h-4 w-4 text-indigo-600" />
                  Pencari &amp; Penyimpan Lowongan LinkedIn
                </div>
                <h3 className="mt-2 text-lg font-bold tracking-tight text-slate-950">
                  Simpan tautan lowongan dan pantau tenggatnya di satu papan.
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Tempel URL lowongan dari LinkedIn atau portal kerja lain
                  langsung ke kartu Wishlist, lengkap dengan estimasi gaji dan
                  deskripsi posisi.
                </p>
              </div>
              <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-950">
                    Business Development Executive — MitraGlobal Solusi
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500">
                    linkedin.com/jobs/view/... • Remote • Rp 15jt – 22jt/bln
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-[#FAFAFA] px-3 py-1.5 text-xs font-medium text-slate-700">
                  <ExternalLink className="h-3.5 w-3.5 text-indigo-600" />
                  Tersimpan di Wishlist
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="cara-kerja"
        className="border-t border-slate-200/80 bg-[#FAFAFA] py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Cara Kerja
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Tiga langkah sederhana untuk mulai.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Buat Akun & Siapkan CV",
                desc: "Daftar dengan email Anda, lalu unggah PDF CV atau bangun dari nol menggunakan wawancara AI CV Builder.",
              },
              {
                step: "02",
                title: "Catat & Analisis Lowongan",
                desc: "Tambahkan lowongan target ke papan Kanban dan cek kecocokan CV sebelum mengirim lamaran.",
              },
              {
                step: "03",
                title: "Pantau Progres & Follow-Up",
                desc: "Geser kartu seiring proses seleksi berjalan dan ikuti pengingat follow-up di halaman Dashboard.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 bg-white p-6"
              >
                <span className="text-xs font-bold text-indigo-600 tabular-nums">
                  {item.step}
                </span>
                <h3 className="mt-2 text-base font-bold text-slate-950">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clean Closing CTA (No Demo Account) */}
      <section className="border-t border-slate-200/80 bg-white py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Mulai kelola lamaran kerja Anda hari ini.
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm sm:text-base text-slate-600">
            Buat akun pribadi Anda secara gratis. Seluruh data lamaran dan CV
            tersimpan terpisah dan aman untuk masing-masing pengguna.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link href="/register">
              <Button
                size="lg"
                className="h-11 px-6 bg-zinc-900 hover:bg-zinc-800 text-white gap-2"
              >
                Daftar Sekarang
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button
                variant="outline"
                size="lg"
                className="h-11 px-6 border-slate-300 text-slate-800 hover:bg-slate-50"
              >
                Masuk ke Akun
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="mt-auto border-t border-slate-200/80 bg-[#FAFAFA] py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:px-6 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <span className="font-semibold text-slate-900">JobTrack</span>
            <span className="hidden sm:inline text-slate-300">|</span>
            <span>
              Next.js · TypeScript · Tailwind CSS · Supabase · Gemini AI
            </span>
          </div>
          <div className="flex items-center gap-5">
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-950 transition-colors"
            >
              GitHub Repository
            </a>
            <span>© 2026 JobTrack</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
