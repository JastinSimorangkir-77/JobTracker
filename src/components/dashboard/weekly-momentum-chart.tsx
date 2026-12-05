"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

const WEEKLY_DATA = [
  { label: "Mgg 1", applied: 3, interviews: 1 },
  { label: "Mgg 2", applied: 5, interviews: 2 },
  { label: "Mgg 3", applied: 4, interviews: 2 },
  { label: "Mgg 4", applied: 7, interviews: 3 },
  { label: "Mgg 5", applied: 6, interviews: 4 },
];

const MONTHLY_DATA = [
  { label: "Sep", applied: 12, interviews: 3 },
  { label: "Okt", applied: 16, interviews: 5 },
  { label: "Nov", applied: 21, interviews: 8 },
  { label: "Des", applied: 14, interviews: 6 },
];

export function WeeklyMomentumChart() {
  const [range, setRange] = useState<"weekly" | "monthly">("weekly");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const data = range === "weekly" ? WEEKLY_DATA : MONTHLY_DATA;
  const maxVal = range === "weekly" ? 8 : 24;

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between space-y-0">
        <div>
          <CardTitle>Momentum Lamaran</CardTitle>
          <CardDescription>
            Perbandingan lamaran terkirim vs undangan interview.
          </CardDescription>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setRange("weekly")}
              className={cn(
                "rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer",
                range === "weekly"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
              )}
            >
              5 Minggu
            </button>
            <button
              type="button"
              onClick={() => setRange("monthly")}
              className={cn(
                "rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer",
                range === "monthly"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
              )}
            >
              4 Bulan
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="mb-3 flex items-center justify-end gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-indigo-600" />
            Dilamar
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
            Interview
          </span>
        </div>

        <div className="flex h-52 items-end justify-between gap-3 sm:gap-6 border-b border-slate-100 pb-3 px-2">
          {data.map((d, idx) => {
            const appliedHeight = Math.round((d.applied / maxVal) * 100);
            const interviewHeight = Math.round((d.interviews / maxVal) * 100);
            const isHovered = hoveredIdx === idx;

            return (
              <div
                key={`${range}-${d.label}`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="relative flex flex-1 flex-col items-center gap-2 h-full justify-end cursor-pointer"
              >
                {isHovered && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute -top-2 z-10 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-white shadow-md"
                  >
                    {d.applied} Lamaran • {d.interviews} Interview
                  </motion.div>
                )}

                <div className="flex w-full max-w-[56px] items-end justify-center gap-1.5 h-full">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${appliedHeight}%` }}
                    transition={{
                      duration: 0.5,
                      delay: idx * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={cn(
                      "w-1/2 rounded-t-md bg-indigo-600/90 transition-colors",
                      isHovered && "bg-indigo-600"
                    )}
                  />
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${interviewHeight}%` }}
                    transition={{
                      duration: 0.5,
                      delay: 0.08 + idx * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={cn(
                      "w-1/2 rounded-t-md bg-emerald-500/90 transition-colors",
                      isHovered && "bg-emerald-500"
                    )}
                  />
                </div>
                <span className="text-xs font-medium text-slate-500">
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            {range === "weekly"
              ? "Konsistensi terbaik: Minggu 4 & Minggu 5"
              : "Puncak aktivitas: November (21 lamaran)"}
          </span>
          <span className="font-medium text-emerald-600">
            +24% konversi ke tahap interview
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
