"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  Target,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface StatsCardsProps {
  totalJobs: number;
  appliedOrBeyond: number;
  responseRate: number;
  interviewCount: number;
  offerCount: number;
  avgMatch: number;
}

const cardMotion = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.06,
      duration: 0.35,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};

export function StatsCards({
  totalJobs,
  appliedOrBeyond,
  responseRate,
  interviewCount,
  offerCount,
  avgMatch,
}: StatsCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <motion.div
        custom={0}
        initial="hidden"
        animate="visible"
        variants={cardMotion}
        whileHover={{ y: -2 }}
        transition={{ duration: 0.15 }}
      >
        <Card className="h-full transition-shadow hover:shadow-md">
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
      </motion.div>

      <motion.div
        custom={1}
        initial="hidden"
        animate="visible"
        variants={cardMotion}
        whileHover={{ y: -2 }}
        transition={{ duration: 0.15 }}
      >
        <Card className="h-full transition-shadow hover:shadow-md">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Tingkat Respons &amp; Interview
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
      </motion.div>

      <motion.div
        custom={2}
        initial="hidden"
        animate="visible"
        variants={cardMotion}
        whileHover={{ y: -2 }}
        transition={{ duration: 0.15 }}
      >
        <Card className="h-full transition-shadow hover:shadow-md">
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
      </motion.div>

      <motion.div
        custom={3}
        initial="hidden"
        animate="visible"
        variants={cardMotion}
        whileHover={{ y: -2 }}
        transition={{ duration: 0.15 }}
      >
        <Card className="h-full transition-shadow hover:shadow-md">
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
      </motion.div>
    </div>
  );
}
