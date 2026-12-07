"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { JobApplication, JobStatus } from "@/types/jobtrack";

const PIPELINE_META: {
  status: JobStatus;
  label: string;
  barColor: string;
  badgeVariant: "slate" | "default" | "sky" | "amber" | "emerald" | "rose";
}[] = [
  {
    status: "wishlist",
    label: "Wishlist",
    barColor: "bg-slate-400",
    badgeVariant: "slate",
  },
  {
    status: "applied",
    label: "Applied",
    barColor: "bg-indigo-600",
    badgeVariant: "default",
  },
  {
    status: "test",
    label: "Psikotes / Tes",
    barColor: "bg-sky-500",
    badgeVariant: "sky",
  },
  {
    status: "interview",
    label: "Interview",
    barColor: "bg-amber-500",
    badgeVariant: "amber",
  },
  {
    status: "offer",
    label: "Offering",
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

export function PipelineChart({ jobs }: { jobs: JobApplication[] }) {
  const totalJobs = jobs.length;

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Distribusi Pipeline Lamaran</CardTitle>
        <CardDescription>
          Sebaran lamaran berdasarkan tahapan rekrutmen saat ini.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {PIPELINE_META.map((stage, idx) => {
          const count = jobs.filter((j) => j.status === stage.status).length;
          const pct = totalJobs > 0 ? Math.round((count / totalJobs) * 100) : 0;
          return (
            <div key={stage.status} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <Badge variant={stage.badgeVariant}>{stage.label}</Badge>
                <span className="text-xs font-semibold text-slate-700 tabular-nums">
                  {count} lamaran ({pct}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{
                    duration: 0.6,
                    delay: 0.1 + idx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`h-full rounded-full ${stage.barColor}`}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
