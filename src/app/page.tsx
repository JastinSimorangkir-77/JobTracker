"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { useJobTrack } from "@/context/jobtrack-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { JobStatus } from "@/types/jobtrack";

const PIPELINE_META: {
  status: JobStatus;
  label: string;
  barColor: string;
  badgeVariant: "slate" | "default" | "amber" | "emerald" | "rose";
}[] = [
  {
    status: "wishlist",
    label: "Wishlist",
    barColor: "bg-slate-400",
    badgeVariant: "slate",
  },
  {
    status: "applied",
    label: "Dilamar",
    barColor: "bg-indigo-600",
    badgeVariant: "default",
  },
  {
    status: "interview",
    label: "Interview",
    barColor: "bg-amber-500",
    badgeVariant: "amber",
  },
  {
    status: "offer",
    label: "Offer",
    barColor: "bg-emerald-500",
    badgeVariant: "emerald",
  },
  {
    status: "rejected",
    label: "Ditolak",
    barColor: "bg-rose-400",
    badgeVariant: "rose",
  },
];

const WEEKLY_DATA = [
  { week: "Mgg 1", applied: 3, interviews: 1 },
  { week: "Mgg 2", applied: 5, interviews: 2 },
  { week: "Mgg 3", applied: 4, interviews: 2 },
  { week: "Mgg 4", applied: 7, interviews: 3 },
  { week: "Mgg 5", applied: 6, interviews: 4 },
];

export default function DashboardPage() {
  const { jobs, activities, profile } = useJobTrack();

  const totalJobs = jobs.length;
  const interviewCount = jobs.filter((j) => j.status === "interview").length;
  const offerCount = jobs.filter((j) => j.status === "offer").length;
  const appliedOrBeyond = jobs.filter(
    (j) => j.status !== "wishlist"
  ).length;
  const responseRate =
    appliedOrBeyond > 0
      ? Math.round(((interviewCount + offerCount) / appliedOrBeyond) * 100)
      : 0;
  const avgMatch =
    totalJobs > 0
      ? Math.round(
          jobs.reduce((acc, j) => acc + j.matchScore, 0) / totalJobs
        )
      : 0;

  const upcomingSteps = jobs
    .filter((j) => j.nextStep && j.status !== "rejected")
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Welcome Header Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="emerald">Aktif Mencari</Badge>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs font-medium text-slate-500">
              Target: {profile.targetRole}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Selamat datang kembali, {profile.name.split(" ")[0]}
          </h2>
          <p className="text-sm text-slate-500">
            Anda memiliki{" "}
            <span className="font-semibold text-slate-900">
              {interviewCount} sesi interview aktif
            </span>{" "}
            dan{" "}
            <span className="font-semibold text-emerald-600">
              {offerCount} penawaran kerja
            </span>{" "}
            dalam pipeline minggu ini.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/cv-matcher">
            <Button variant="outline" className="gap-2">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              Cek Skor CV
            </Button>
          </Link>
          <Link href="/job-board">
            <Button className="gap-2">
              Buka Job Board
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Total Lamaran Terlacak
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Briefcase className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2.5">
              <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {totalJobs}
              </span>
              <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-600">
                <ArrowUpRight className="h-3.5 w-3.5" />
                +3 minggu ini
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              {appliedOrBeyond} sudah dikirim ke perusahaan
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Tingkat Respons & Interview
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2.5">
              <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {responseRate}%
              </span>
              <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-600">
                <ArrowUpRight className="h-3.5 w-3.5" />
                Di atas rata-rata
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              {interviewCount} tahap interview sedang berjalan
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Penawaran (Offer)
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2.5">
              <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {offerCount}
              </span>
              <Badge variant="emerald" className="text-[11px]">
                Aktif
              </Badge>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Siap untuk negosiasi kompensasi
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Rata-rata AI Match Score
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Target className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2.5">
              <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {avgMatch}%
              </span>
              <span className="text-xs font-medium text-emerald-600">
                Sangat Cocok
              </span>
            </div>
            <Progress
              value={avgMatch}
              className="mt-2.5 h-1.5"
              indicatorClassName="bg-emerald-500"
            />
          </CardContent>
        </Card>
      </div>

      {/* Middle Section: Pipeline Distribution + Weekly Momentum */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Distribusi Pipeline Lamaran</CardTitle>
            <CardDescription>
              Sebaran lamaran berdasarkan tahapan rekrutmen saat ini.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {PIPELINE_META.map((stage) => {
              const count = jobs.filter((j) => j.status === stage.status).length;
              const pct = totalJobs > 0 ? Math.round((count / totalJobs) * 100) : 0;
              return (
                <div key={stage.status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <Badge variant={stage.badgeVariant}>{stage.label}</Badge>
                    </div>
                    <span className="text-xs font-semibold text-slate-700 tabular-nums">
                      {count} lamaran ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${stage.barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Momentum Mingguan</CardTitle>
              <CardDescription>
                Perbandingan lamaran terkirim vs undangan interview 5 minggu terakhir.
              </CardDescription>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-indigo-600" />
                Dilamar
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
                Interview
              </span>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="flex h-52 items-end justify-between gap-3 sm:gap-6 border-b border-slate-100 pb-3 px-2">
              {WEEKLY_DATA.map((d) => {
                const maxVal = 8;
                const appliedHeight = Math.round((d.applied / maxVal) * 100);
                const interviewHeight = Math.round((d.interviews / maxVal) * 100);
                return (
                  <div
                    key={d.week}
                    className="group flex flex-1 flex-col items-center gap-2 h-full justify-end"
                  >
                    <div className="flex w-full max-w-[56px] items-end justify-center gap-1.5 h-full">
                      <div
                        className="w-1/2 rounded-t-md bg-indigo-600/90 transition-all duration-300 group-hover:bg-indigo-600 relative"
                        style={{ height: `${appliedHeight}%` }}
                        title={`${d.applied} Lamaran`}
                      />
                      <div
                        className="w-1/2 rounded-t-md bg-emerald-500/90 transition-all duration-300 group-hover:bg-emerald-500 relative"
                        style={{ height: `${interviewHeight}%` }}
                        title={`${d.interviews} Interview`}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-500">
                      {d.week}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>Konsistensi terbaik: Minggu 4 &amp; Minggu 5</span>
              <span className="font-medium text-emerald-600">
                +24% konversi ke tahap interview
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Section: Upcoming Steps & Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Agenda &amp; Langkah Berikutnya</CardTitle>
              <CardDescription>
                Tindak lanjut prioritas untuk lamaran aktif Anda.
              </CardDescription>
            </div>
            <Link
              href="/job-board"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Lihat semua
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingSteps.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                Belum ada agenda tindak lanjut. Tambahkan lamaran baru di Job Board.
              </p>
            ) : (
              upcomingSteps.map((job) => (
                <div
                  key={job.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-slate-50/50 p-3.5 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white ${job.companyColor}`}
                    >
                      {job.companyInitials}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900">
                          {job.role}
                        </p>
                        <span className="text-xs text-slate-400">•</span>
                        <span className="text-xs font-medium text-slate-600">
                          {job.company}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                        <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                        <span>{job.nextStep}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <Badge
                      variant={
                        job.status === "offer"
                          ? "emerald"
                          : job.status === "interview"
                            ? "amber"
                            : "default"
                      }
                    >
                      {job.matchScore}% Match
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Aktivitas Terbaru</CardTitle>
            <CardDescription>
              Log pembaruan status dan analisis CV secara real-time.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activities.slice(0, 5).map((act) => (
                <div key={act.id} className="flex items-start gap-3">
                  <div
                    className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                      act.type === "offer"
                        ? "bg-emerald-500"
                        : act.type === "interview"
                          ? "bg-amber-500"
                          : act.type === "cv"
                            ? "bg-indigo-600"
                            : "bg-slate-400"
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 leading-snug">
                      {act.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {act.description}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="h-3 w-3" />
                      {act.timestamp}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
