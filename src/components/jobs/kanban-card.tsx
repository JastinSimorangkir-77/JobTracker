"use client";

import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { Calendar, GripVertical, Sparkles, Wallet } from "lucide-react";
import { JobApplication } from "@/types/jobtrack";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface KanbanCardContentProps {
  job: JobApplication;
  isOverlay?: boolean;
  isDragging?: boolean;
  onClick?: () => void;
}

export function KanbanCardContent({
  job,
  isOverlay = false,
  isDragging = false,
  onClick,
}: KanbanCardContentProps) {
  const matchVariant =
    job.matchScore >= 80
      ? "emerald"
      : job.matchScore >= 65
        ? "default"
        : "amber";

  return (
    <div
      onClick={onClick}
      className={cn(
        "group select-none rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-150",
        !isOverlay &&
          "cursor-grab active:cursor-grabbing hover:border-indigo-300 hover:shadow-md",
        isDragging && "opacity-35 border-dashed border-indigo-300 shadow-none",
        isOverlay &&
          "cursor-grabbing rotate-[1.8deg] scale-[1.03] border-indigo-400 shadow-xl ring-2 ring-indigo-600/20"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white shadow-xs",
              job.companyColor
            )}
          >
            {job.companyInitials}
          </div>
          <div className="min-w-0">
            <h4 className="truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
              {job.role}
            </h4>
            <p className="truncate text-xs font-medium text-slate-500">
              {job.company}
            </p>
          </div>
        </div>
        <GripVertical className="h-4 w-4 shrink-0 text-slate-300 opacity-60 group-hover:opacity-100 transition-opacity" />
      </div>

      {/* Badges: AI Match Score + WorkMode */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {job.matchScore > 0 && (
          <Badge variant={matchVariant} className="text-[11px] px-2 py-0">
            <Sparkles className="h-3 w-3" />
            {job.matchScore}% Match
          </Badge>
        )}
        <Badge variant="outline" className="text-[11px] px-2 py-0">
          {job.workMode}
        </Badge>
      </div>

      {/* Footer: Salary & Applied Date */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1 truncate font-medium text-slate-700">
          <Wallet className="h-3 w-3 shrink-0 text-slate-400" />
          <span className="truncate">{job.salary}</span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 text-slate-400 tabular-nums">
          <Calendar className="h-3 w-3" />
          {job.appliedDate || "-"}
        </span>
      </div>
    </div>
  );
}

interface DraggableKanbanCardProps {
  job: JobApplication;
  onSelect: (job: JobApplication) => void;
}

export function DraggableKanbanCard({
  job,
  onSelect,
}: DraggableKanbanCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: job.id,
    data: { job },
  });

  return (
    <div ref={setNodeRef} {...listeners} {...attributes}>
      <KanbanCardContent
        job={job}
        isDragging={isDragging}
        onClick={() => onSelect(job)}
      />
    </div>
  );
}
