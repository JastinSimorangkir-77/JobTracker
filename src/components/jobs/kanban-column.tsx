"use client";

import React from "react";
import { useDroppable } from "@dnd-kit/core";
import { Plus } from "lucide-react";
import { JobApplication, JobStatus } from "@/types/jobtrack";
import { DraggableKanbanCard } from "@/components/jobs/kanban-card";
import { cn } from "@/lib/utils";

export interface KanbanColumnMeta {
  id: JobStatus;
  title: string;
  dotColor: string;
  badgeVariant: "slate" | "default" | "sky" | "amber" | "emerald" | "rose";
}

interface KanbanColumnProps {
  column: KanbanColumnMeta;
  jobs: JobApplication[];
  onAddClick: (status: JobStatus) => void;
  onSelectJob: (job: JobApplication) => void;
}

export function KanbanColumn({
  column,
  jobs,
  onAddClick,
  onSelectJob,
}: KanbanColumnProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: column.id,
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex w-[290px] shrink-0 flex-col rounded-2xl border border-slate-200/80 bg-slate-100/60 p-3 transition-all duration-150",
        isOver &&
          "border-indigo-400 bg-indigo-50/50 ring-2 ring-indigo-600/20"
      )}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between px-1 pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={cn("h-2.5 w-2.5 shrink-0 rounded-full", column.dotColor)}
          />
          <h3 className="truncate text-sm font-semibold text-slate-900">
            {column.title}
          </h3>
          <span className="rounded-full border border-slate-200/70 bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 tabular-nums">
            {jobs.length}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onAddClick(column.id)}
          className="rounded-md p-1 text-slate-400 hover:bg-white hover:text-slate-700 transition-colors cursor-pointer"
          title={`Tambah ke ${column.title}`}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Cards List */}
      <div className="flex-1 space-y-2.5 min-h-[160px]">
        {jobs.length === 0 ? (
          <div
            className={cn(
              "flex h-28 items-center justify-center rounded-xl border border-dashed px-4 text-center transition-colors",
              isOver
                ? "border-indigo-400 bg-indigo-50/60 text-indigo-600"
                : "border-slate-300/80 bg-white/40 text-slate-400"
            )}
          >
            <p className="text-xs">
              {isOver
                ? `Lepaskan kartu di ${column.title}`
                : "Tarik kartu ke sini atau klik +"}
            </p>
          </div>
        ) : (
          jobs.map((job) => (
            <DraggableKanbanCard
              key={job.id}
              job={job}
              onSelect={onSelectJob}
            />
          ))
        )}
      </div>
    </div>
  );
}
