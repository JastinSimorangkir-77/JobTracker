"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface CircularScoreProps {
  score: number;
  size?: number;
  strokeWidth?: number;
}

export function CircularScore({
  score,
  size = 128,
  strokeWidth = 10,
}: CircularScoreProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    clamped >= 80
      ? "#10b981" // emerald-500
      : clamped >= 65
        ? "#4f46e5" // indigo-600
        : "#f43f5e"; // rose-500

  const textColor =
    clamped >= 80
      ? "text-emerald-600"
      : clamped >= 65
        ? "text-indigo-600"
        : "text-rose-600";

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={cn(
            "text-2xl font-extrabold tracking-tight tabular-nums leading-none",
            textColor
          )}
        >
          {clamped}%
        </span>
        <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          ATS Match
        </span>
      </div>
    </div>
  );
}
