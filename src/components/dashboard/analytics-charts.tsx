"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { JobApplication, JobStatus } from "@/types/jobtrack";

const STATUS_CONFIG: {
  status: JobStatus;
  label: string;
  color: string;
}[] = [
  { status: "wishlist", label: "Wishlist", color: "#94a3b8" },
  { status: "applied", label: "Applied", color: "#4f46e5" },
  { status: "test", label: "Psikotes", color: "#0ea5e9" },
  { status: "interview", label: "Interview", color: "#f59e0b" },
  { status: "offer", label: "Offering", color: "#10b981" },
  { status: "rejected", label: "Ditolak", color: "#f43f5e" },
];

function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatWeekLabel(date: Date): string {
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

export function AnalyticsCharts({ jobs }: { jobs: JobApplication[] }) {
  const [nowMs, setNowMs] = useState<number>(0);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) setNowMs(Date.now());
    });
    return () => {
      active = false;
    };
  }, []);

  // 1. Weekly application trend (last 6 weeks computed from real appliedDate)
  const weeklyTrend = useMemo(() => {
    if (nowMs === 0) return [];
    const now = new Date(nowMs);
    const currentWeekStart = getWeekStart(now);
    const buckets: {
      key: string;
      week: string;
      lamaran: number;
      lanjutan: number;
    }[] = [];

    for (let i = 5; i >= 0; i--) {
      const start = new Date(currentWeekStart);
      start.setDate(start.getDate() - i * 7);
      const end = new Date(start);
      end.setDate(end.getDate() + 7);

      const inWeek = jobs.filter((j) => {
        if (!j.appliedDate) return false;
        const parsed = new Date(j.appliedDate);
        if (Number.isNaN(parsed.getTime())) return false;
        return parsed >= start && parsed < end;
      });

      buckets.push({
        key: start.toISOString(),
        week: formatWeekLabel(start),
        lamaran: inWeek.length,
        lanjutan: inWeek.filter(
          (j) =>
            j.status === "test" ||
            j.status === "interview" ||
            j.status === "offer"
        ).length,
      });
    }

    return buckets;
  }, [jobs, nowMs]);

  // 2. Status distribution computed from real jobs
  const statusData = useMemo(() => {
    return STATUS_CONFIG.map((cfg) => ({
      name: cfg.label,
      jumlah: jobs.filter((j) => j.status === cfg.status).length,
      color: cfg.color,
    }));
  }, [jobs]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Weekly Trend AreaChart */}
      <Card className="lg:col-span-7">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 space-y-0">
          <div>
            <CardTitle>Tren Lamaran per Minggu</CardTitle>
            <CardDescription>
              Aktivitas lamaran dan progres seleksi dalam 6 minggu terakhir.
            </CardDescription>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
              Total Lamaran
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Lolos Seleksi
            </span>
          </div>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={weeklyTrend}
                margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorLamaran" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorLanjutan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="week"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 8px 20px rgba(15,23,42,0.08)",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="lamaran"
                  name="Total Lamaran"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorLamaran)"
                />
                <Area
                  type="monotone"
                  dataKey="lanjutan"
                  name="Lolos Seleksi"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorLanjutan)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Status Distribution BarChart */}
      <Card className="lg:col-span-5">
        <CardHeader>
          <CardTitle>Distribusi Status Lamaran</CardTitle>
          <CardDescription>
            Jumlah lamaran aktif di setiap tahapan pipeline Kanban Anda.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={statusData}
                margin={{ top: 10, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                />
                <Tooltip
                  cursor={{ fill: "rgba(148, 163, 184, 0.1)" }}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 8px 20px rgba(15,23,42,0.08)",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="jumlah" name="Jumlah Lamaran" radius={[8, 8, 0, 0]} maxBarSize={36}>
                  {statusData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
