"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Building2,
  Calendar,
  ExternalLink,
  Link2,
  MapPin,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { JobApplication, JobStatus, Priority, WorkMode } from "@/types/jobtrack";
import { KanbanColumnMeta } from "@/components/jobs/kanban-column";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface JobDetailDrawerProps {
  job: JobApplication | null;
  columns: KanbanColumnMeta[];
  onClose: () => void;
  onMoveStatus: (id: string, status: JobStatus) => void;
  onUpdate: (id: string, updates: Partial<JobApplication>) => void;
  onDelete: (id: string) => void;
}

export function JobDetailDrawer({
  job,
  columns,
  onClose,
  onMoveStatus,
  onUpdate,
  onDelete,
}: JobDetailDrawerProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (job) {
      document.addEventListener("keydown", handleKey);
    }
    return () => document.removeEventListener("keydown", handleKey);
  }, [job, onClose]);

  return (
    <AnimatePresence>
      {job && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[2px]"
            onClick={onClose}
          />

          {/* Slide-over Drawer Panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 p-5">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white",
                    job.companyColor
                  )}
                >
                  {job.companyInitials}
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-base font-bold text-slate-900">
                    {job.role}
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                    <Building2 className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{job.company}</span>
                    <span>•</span>
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{job.location}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                aria-label="Tutup panel detail"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              {/* AI Match Banner if score exists */}
              {job.matchScore > 0 && (
                <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 p-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-900">
                        Skor Kecocokan CV (AI)
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {job.aiFeedback ||
                          "Kesesuaian berdasarkan analisis kata kunci CV."}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      job.matchScore >= 80
                        ? "emerald"
                        : job.matchScore >= 65
                          ? "default"
                          : "amber"
                    }
                    className="text-xs font-bold tabular-nums"
                  >
                    {job.matchScore}%
                  </Badge>
                </div>
              )}

              {/* Editable Role & Company */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">
                    Posisi / Jabatan
                  </label>
                  <Input
                    value={job.role}
                    onChange={(e) => onUpdate(job.id, { role: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">
                    Perusahaan
                  </label>
                  <Input
                    value={job.company}
                    onChange={(e) =>
                      onUpdate(job.id, { company: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* Status, Priority, WorkMode */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">
                    Status Pipeline
                  </label>
                  <Select
                    value={job.status}
                    onChange={(e) =>
                      onMoveStatus(job.id, e.target.value as JobStatus)
                    }
                  >
                    {columns.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">
                    Mode Kerja
                  </label>
                  <Select
                    value={job.workMode}
                    onChange={(e) =>
                      onUpdate(job.id, { workMode: e.target.value as WorkMode })
                    }
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">
                    Prioritas
                  </label>
                  <Select
                    value={job.priority}
                    onChange={(e) =>
                      onUpdate(job.id, { priority: e.target.value as Priority })
                    }
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </Select>
                </div>
              </div>

              {/* Location & Salary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">
                    Lokasi
                  </label>
                  <Input
                    value={job.location}
                    onChange={(e) =>
                      onUpdate(job.id, { location: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">
                    Estimasi Gaji
                  </label>
                  <Input
                    value={job.salary}
                    onChange={(e) =>
                      onUpdate(job.id, { salary: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* Next Step & Job URL */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600 flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> Langkah Berikutnya
                  </label>
                  <Input
                    placeholder="cth. Psikotes / Interview HR"
                    value={job.nextStep || ""}
                    onChange={(e) =>
                      onUpdate(job.id, { nextStep: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600 flex items-center gap-1">
                    <Link2 className="h-3.5 w-3.5" /> URL Lowongan
                  </label>
                  <Input
                    type="url"
                    placeholder="https://..."
                    value={job.url || ""}
                    onChange={(e) => onUpdate(job.id, { url: e.target.value })}
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600">
                  Catatan Lamaran &amp; Interview
                </label>
                <Textarea
                  rows={4}
                  placeholder="Catat nama recruiter, hasil psikotes, poin interview, atau detail penawaran..."
                  value={job.notes || ""}
                  onChange={(e) => onUpdate(job.id, { notes: e.target.value })}
                />
              </div>

              {job.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {job.tags.map((tag) => (
                    <Badge key={tag} variant="slate">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-slate-200/80 bg-slate-50/70 px-5 py-3.5">
              <Button
                type="button"
                variant="ghost"
                className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                onClick={() => {
                  onDelete(job.id);
                  onClose();
                }}
              >
                <Trash2 className="h-4 w-4" />
                Hapus
              </Button>

              <div className="flex items-center gap-2">
                {job.url && (
                  <a href={job.url} target="_blank" rel="noreferrer">
                    <Button type="button" variant="outline" size="sm">
                      <ExternalLink className="h-3.5 w-3.5" />
                      Buka Link
                    </Button>
                  </a>
                )}
                <Button type="button" onClick={onClose}>
                  Selesai
                </Button>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
