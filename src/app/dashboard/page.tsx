"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  Clock,
  Copy,
  ExternalLink,
  FilePenLine,
  Sparkles,
} from "lucide-react";
import { useJobTrack } from "@/context/jobtrack-context";
import { useToast } from "@/components/ui/toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { AnalyticsCharts } from "@/components/dashboard/analytics-charts";

function daysSince(dateStr: string, nowMs: number): number {
  if (!dateStr || nowMs === 0) return 0;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return 0;
  const diffMs = nowMs - parsed.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

export default function DashboardPage() {
  const { toast } = useToast();
  const { jobs, activities, profile, isHydrated } = useJobTrack();
  const [nowMs, setNowMs] = useState<number>(0);

  const handleCopyFollowUp = async (role: string, company: string) => {
    const sender = profile.name.trim() || "Pelamar";
    const msg = `Yth. Tim Rekrutmen ${company},\n\nSaya ${sender} ingin menanyakan perkembangan terbaru mengenai lamaran saya untuk posisi ${role}. Saya masih sangat antusias untuk dapat berkontribusi di ${company} dan siap mengikuti tahap seleksi berikutnya.\n\nTerima kasih atas waktu dan perhatian Bapak/Ibu.\n\nHormat saya,\n${sender}`;
    try {
      await navigator.clipboard.writeText(msg);
      toast({
        title: "Pesan follow-up disalin",
        description: `Siap dikirim ke HRD ${company} untuk posisi ${role}.`,
        variant: "success",
      });
    } catch {
      toast({
        title: "Gagal menyalin pesan",
        description: "Izinkan akses clipboard pada browser Anda.",
        variant: "error",
      });
    }
  };

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) setNowMs(Date.now());
    });
    return () => {
      active = false;
    };
  }, []);

  const totalJobs = jobs.length;
  const interviewCount = jobs.filter(
    (j) => j.status === "interview" || j.status === "test"
  ).length;
  const offerCount = jobs.filter((j) => j.status === "offer").length;
  const appliedOrBeyond = jobs.filter((j) => j.status !== "wishlist").length;

  const responseRate =
    appliedOrBeyond > 0
      ? Math.round(((interviewCount + offerCount) / appliedOrBeyond) * 100)
      : 0;

  const scoredJobs = jobs.filter((j) => j.matchScore > 0);
  const avgMatch =
    scoredJobs.length > 0
      ? Math.round(
          scoredJobs.reduce((acc, j) => acc + j.matchScore, 0) /
            scoredJobs.length
        )
      : 0;

  // Detect applications stuck in "applied" status for > 7 days
  const followUpReminders = useMemo(() => {
    if (nowMs === 0) return [];
    return jobs
      .filter(
        (j) => j.status === "applied" && daysSince(j.appliedDate, nowMs) > 7
      )
      .map((j) => ({
        ...j,
        daysWaiting: daysSince(j.appliedDate, nowMs),
      }))
      .sort((a, b) => b.daysWaiting - a.daysWaiting);
  }, [jobs, nowMs]);

  if (!isHydrated) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full rounded-2xl" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Skeleton className="h-80 rounded-xl lg:col-span-7" />
          <Skeleton className="h-80 rounded-xl lg:col-span-5" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200/80 bg-white/95 p-5 sm:p-6 shadow-[0_2px_8px_rgba(15,23,42,0.03)]"
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="emerald">Workspace Aktif</Badge>
            <span className="text-xs text-slate-300">•</span>
            <span className="text-xs font-medium text-slate-500">
              Target: {profile.targetRole || "Karier Impian"}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Selamat datang kembali,{" "}
            {profile.name.trim() ? profile.name.split(" ")[0] : "Pengguna"}
          </h2>
          <p className="text-sm text-slate-500">
            Saat ini Anda melacak{" "}
            <span className="font-semibold text-slate-900">
              {totalJobs} lamaran
            </span>
            , dengan{" "}
            <span className="font-semibold text-indigo-600">
              {interviewCount} tahap tes/interview
            </span>{" "}
            dan{" "}
            <span className="font-semibold text-emerald-600">
              {offerCount} penawaran (Offering)
            </span>
            .
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/cv-builder">
            <Button variant="outline" size="sm" className="gap-1.5">
              <FilePenLine className="h-4 w-4 text-indigo-600" />
              AI CV Builder
            </Button>
          </Link>
          <Link href="/cv-matcher">
            <Button variant="outline" size="sm" className="gap-1.5">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              Cek Skor CV
            </Button>
          </Link>
          <Link href="/job-board">
            <Button size="sm" className="gap-1.5">
              Buka Job Board
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* KPI Metrics Grid */}
      <StatsCards
        totalJobs={totalJobs}
        appliedOrBeyond={appliedOrBeyond}
        responseRate={responseRate}
        interviewCount={interviewCount}
        offerCount={offerCount}
        avgMatch={avgMatch}
      />

      {/* Recharts Analytics Section */}
      <AnalyticsCharts jobs={jobs} />

      {/* Bottom Section: Follow-up Reminders (>7 days in Applied) + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <BellRing className="h-4 w-4" />
              </div>
              <div>
                <CardTitle>Perlu Follow-Up</CardTitle>
                <CardDescription>
                  Lamaran berstatus Applied yang sudah lewat 7 hari tanpa
                  pembaruan.
                </CardDescription>
              </div>
            </div>
            {followUpReminders.length > 0 && (
              <Badge variant="amber">{followUpReminders.length} Perlu Follow-up</Badge>
            )}
          </CardHeader>
          <CardContent className="space-y-3">
            {followUpReminders.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 py-8 px-4 text-center">
                <p className="text-sm font-semibold text-slate-700">
                  Semua lamaran masih terpantau tepat waktu!
                </p>
                <p className="mt-1 text-xs text-slate-500 max-w-sm">
                  Belum ada lamaran yang tertahan lebih dari 7 hari di status
                  Applied. Pengingat otomatis akan muncul di sini bila ada.
                </p>
              </div>
            ) : (
              followUpReminders.map((job) => (
                <div
                  key={job.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-200/80 bg-amber-50/40 p-3.5"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white ${job.companyColor}`}
                    >
                      {job.companyInitials}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900">
                          {job.role}
                        </p>
                        <span className="text-xs text-slate-400">•</span>
                        <span className="text-xs font-medium text-slate-600">
                          {job.company}
                        </span>
                      </div>
                      <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-amber-800">
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                        Sudah <strong>{job.daysWaiting} hari</strong> di tahap
                        Applied (dilamar {job.appliedDate}).
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopyFollowUp(job.role, job.company)}
                      className="gap-1.5 bg-white"
                    >
                      <Copy className="h-3.5 w-3.5 text-indigo-600" />
                      Salin Follow-Up
                    </Button>
                    <Link href={`/job-board?job=${job.id}`}>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="gap-1.5 bg-white"
                      >
                        <ExternalLink className="h-3.5 w-3.5 text-slate-600" />
                        Detail
                      </Button>
                    </Link>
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
              Log pembaruan status lamaran dan analisis AI secara real-time.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activities.slice(0, 5).map((act) => (
                <div key={act.id} className="flex items-start gap-3">
                  <div
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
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
