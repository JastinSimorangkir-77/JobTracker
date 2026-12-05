"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Calendar, Clock, Sparkles } from "lucide-react";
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
import { StatsCards } from "@/components/dashboard/stats-cards";
import { PipelineChart } from "@/components/dashboard/pipeline-chart";
import { WeeklyMomentumChart } from "@/components/dashboard/weekly-momentum-chart";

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
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
      >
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

      {/* Middle Section: Pipeline Distribution + Weekly Momentum */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <PipelineChart jobs={jobs} />
        </div>
        <div className="lg:col-span-7">
          <WeeklyMomentumChart />
        </div>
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
