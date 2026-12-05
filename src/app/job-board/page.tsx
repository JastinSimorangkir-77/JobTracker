"use client";

import React, { useMemo, useState } from "react";
import {
  Building2,
  Calendar,
  ExternalLink,
  GripVertical,
  KanbanSquare,
  List,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useJobTrack } from "@/context/jobtrack-context";
import { JobApplication, JobStatus, Priority, WorkMode } from "@/types/jobtrack";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AddJobModal } from "@/components/jobs/add-job-modal";
import { cn } from "@/lib/utils";

const COLUMNS: {
  id: JobStatus;
  title: string;
  dotColor: string;
  badgeVariant: "slate" | "default" | "amber" | "emerald" | "rose";
}[] = [
  { id: "wishlist", title: "Wishlist", dotColor: "bg-slate-400", badgeVariant: "slate" },
  { id: "applied", title: "Dilamar", dotColor: "bg-indigo-600", badgeVariant: "default" },
  { id: "interview", title: "Interview", dotColor: "bg-amber-500", badgeVariant: "amber" },
  { id: "offer", title: "Offer", dotColor: "bg-emerald-500", badgeVariant: "emerald" },
  { id: "rejected", title: "Ditolak", dotColor: "bg-rose-500", badgeVariant: "rose" },
];

export default function JobBoardPage() {
  const { jobs, moveJobStatus, updateJob, deleteJob } = useJobTrack();

  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [searchQuery, setSearchQuery] = useState("");
  const [workModeFilter, setWorkModeFilter] = useState<string>("All");
  const [priorityFilter, setPriorityFilter] = useState<string>("All");

  const [draggedJobId, setDraggedJobId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<JobStatus | null>(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addDefaultStatus, setAddDefaultStatus] = useState<JobStatus>("wishlist");
  const [selectedJob, setSelectedJob] = useState<JobApplication | null>(null);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        job.role.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.tags.some((t) => t.toLowerCase().includes(q));
      const matchesWorkMode =
        workModeFilter === "All" || job.workMode === workModeFilter;
      const matchesPriority =
        priorityFilter === "All" || job.priority === priorityFilter;
      return matchesSearch && matchesWorkMode && matchesPriority;
    });
  }, [jobs, searchQuery, workModeFilter, priorityFilter]);

  const handleOpenAddForColumn = (status: JobStatus) => {
    setAddDefaultStatus(status);
    setAddModalOpen(true);
  };

  const handleDropOnColumn = (e: React.DragEvent, status: JobStatus) => {
    e.preventDefault();
    const id = draggedJobId || e.dataTransfer.getData("text/plain");
    if (id) {
      moveJobStatus(id, status);
    }
    setDraggedJobId(null);
    setDragOverColumn(null);
  };

  const activeJobInModal = selectedJob
    ? jobs.find((j) => j.id === selectedJob.id) || null
    : null;

  return (
    <div className="space-y-5">
      {/* Toolbar: Search, Filters & View Toggle */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Cari posisi, perusahaan, atau skill..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <Select
            className="w-36"
            value={workModeFilter}
            onChange={(e) => setWorkModeFilter(e.target.value)}
            aria-label="Filter mode kerja"
          >
            <option value="All">Semua Mode</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
          </Select>

          <Select
            className="w-36"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter prioritas"
          >
            <option value="All">Semua Prioritas</option>
            <option value="High">Prioritas High</option>
            <option value="Medium">Prioritas Medium</option>
            <option value="Low">Prioritas Low</option>
          </Select>
        </div>

        <div className="flex items-center justify-between gap-2.5">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("kanban")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                viewMode === "kanban"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
              )}
            >
              <KanbanSquare className="h-3.5 w-3.5" />
              Kanban
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                viewMode === "list"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
              )}
            >
              <List className="h-3.5 w-3.5" />
              Daftar
            </button>
          </div>

          <Button size="sm" onClick={() => handleOpenAddForColumn("wishlist")}>
            <Plus className="h-4 w-4" />
            Lamaran Baru
          </Button>
        </div>
      </div>

      {/* Kanban View */}
      {viewMode === "kanban" ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {COLUMNS.map((col) => {
            const colJobs = filteredJobs.filter((j) => j.status === col.id);
            const isOver = dragOverColumn === col.id;

            return (
              <div
                key={col.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverColumn(col.id);
                }}
                onDragLeave={() => setDragOverColumn(null)}
                onDrop={(e) => handleDropOnColumn(e, col.id)}
                className={cn(
                  "flex w-[300px] shrink-0 flex-col rounded-2xl border border-slate-200/80 bg-slate-100/60 p-3 transition-all",
                  isOver && "border-indigo-400 bg-indigo-50/50 ring-2 ring-indigo-600/20"
                )}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between px-1 pb-3">
                  <div className="flex items-center gap-2">
                    <span className={cn("h-2.5 w-2.5 rounded-full", col.dotColor)} />
                    <h3 className="text-sm font-semibold text-slate-900">
                      {col.title}
                    </h3>
                    <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 border border-slate-200/70 tabular-nums">
                      {colJobs.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenAddForColumn(col.id)}
                    className="rounded-md p-1 text-slate-400 hover:bg-white hover:text-slate-700 transition-colors cursor-pointer"
                    title={`Tambah ke ${col.title}`}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                {/* Cards */}
                <div className="flex-1 space-y-2.5 min-h-[140px]">
                  {colJobs.length === 0 ? (
                    <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-slate-300/80 bg-white/40 px-4 text-center">
                      <p className="text-xs text-slate-400">
                        Tarik kartu ke sini atau klik + untuk menambah
                      </p>
                    </div>
                  ) : (
                    colJobs.map((job) => (
                      <div
                        key={job.id}
                        draggable
                        onDragStart={(e) => {
                          setDraggedJobId(job.id);
                          e.dataTransfer.setData("text/plain", job.id);
                        }}
                        onDragEnd={() => {
                          setDraggedJobId(null);
                          setDragOverColumn(null);
                        }}
                        onClick={() => setSelectedJob(job)}
                        className={cn(
                          "group cursor-pointer rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all hover:border-indigo-300 hover:shadow-md",
                          draggedJobId === job.id && "opacity-50 scale-[0.98]"
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={cn(
                                "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white",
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
                          <GripVertical className="h-4 w-4 shrink-0 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          <Badge
                            variant={job.matchScore >= 85 ? "emerald" : "default"}
                            className="text-[11px] px-2 py-0"
                          >
                            <Sparkles className="h-3 w-3" />
                            {job.matchScore}% Match
                          </Badge>
                          <Badge variant="outline" className="text-[11px] px-2 py-0">
                            {job.workMode}
                          </Badge>
                          {job.priority === "High" && (
                            <Badge variant="amber" className="text-[11px] px-2 py-0">
                              High
                            </Badge>
                          )}
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                          <span className="truncate font-medium text-slate-700">
                            {job.salary}
                          </span>
                          <span className="shrink-0 text-slate-400">
                            {job.appliedDate}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Posisi &amp; Perusahaan</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Mode &amp; Lokasi</th>
                  <th className="px-4 py-3.5">Gaji</th>
                  <th className="px-4 py-3.5">Match</th>
                  <th className="px-4 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredJobs.map((job) => {
                  const colMeta = COLUMNS.find((c) => c.id === job.status)!;
                  return (
                    <tr
                      key={job.id}
                      onClick={() => setSelectedJob(job)}
                      className="cursor-pointer hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white",
                              job.companyColor
                            )}
                          >
                            {job.companyInitials}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">
                              {job.role}
                            </p>
                            <p className="text-xs text-slate-500">{job.company}</p>
                          </div>
                        </div>
                      </td>
                      <td
                        className="px-4 py-3.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Select
                          className="h-8 w-32 text-xs"
                          value={job.status}
                          onChange={(e) =>
                            moveJobStatus(job.id, e.target.value as JobStatus)
                          }
                        >
                          {COLUMNS.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.title}
                            </option>
                          ))}
                        </Select>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        <span className="font-medium text-slate-800">
                          {job.workMode}
                        </span>{" "}
                        • {job.location}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-slate-800">
                        {job.salary}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={colMeta.badgeVariant}>
                          {job.matchScore}%
                        </Badge>
                      </td>
                      <td
                        className="px-4 py-3.5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => deleteJob(job.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                          aria-label="Hapus lamaran"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Job Modal */}
      <AddJobModal
        open={addModalOpen}
        onOpenChange={setAddModalOpen}
        defaultStatus={addDefaultStatus}
      />

      {/* Detail & Edit Job Modal */}
      <Dialog
        open={!!activeJobInModal}
        onOpenChange={(open) => {
          if (!open) setSelectedJob(null);
        }}
      >
        {activeJobInModal && (
          <DialogContent
            className="max-w-xl"
            onClose={() => setSelectedJob(null)}
          >
            <DialogHeader>
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white",
                    activeJobInModal.companyColor
                  )}
                >
                  {activeJobInModal.companyInitials}
                </div>
                <div>
                  <DialogTitle>{activeJobInModal.role}</DialogTitle>
                  <DialogDescription className="flex items-center gap-2 mt-0.5">
                    <Building2 className="h-3.5 w-3.5" />
                    <span>{activeJobInModal.company}</span>
                    <span>•</span>
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{activeJobInModal.location}</span>
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-500">
                    Status Pipeline
                  </label>
                  <Select
                    value={activeJobInModal.status}
                    onChange={(e) =>
                      moveJobStatus(
                        activeJobInModal.id,
                        e.target.value as JobStatus
                      )
                    }
                  >
                    {COLUMNS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-500">
                    Prioritas
                  </label>
                  <Select
                    value={activeJobInModal.priority}
                    onChange={(e) =>
                      updateJob(activeJobInModal.id, {
                        priority: e.target.value as Priority,
                      })
                    }
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-500">
                    Mode Kerja
                  </label>
                  <Select
                    value={activeJobInModal.workMode}
                    onChange={(e) =>
                      updateJob(activeJobInModal.id, {
                        workMode: e.target.value as WorkMode,
                      })
                    }
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-500">
                    Kompensasi / Gaji
                  </label>
                  <Input
                    value={activeJobInModal.salary}
                    onChange={(e) =>
                      updateJob(activeJobInModal.id, { salary: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-500 flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> Langkah Berikutnya
                  </label>
                  <Input
                    placeholder="cth. Technical Interview 10 Des"
                    value={activeJobInModal.nextStep || ""}
                    onChange={(e) =>
                      updateJob(activeJobInModal.id, {
                        nextStep: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500">
                  Catatan Lamaran
                </label>
                <Textarea
                  rows={3}
                  placeholder="Catat poin penting interview, nama recruiter, atau feedback..."
                  value={activeJobInModal.notes || ""}
                  onChange={(e) =>
                    updateJob(activeJobInModal.id, { notes: e.target.value })
                  }
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {activeJobInModal.tags.map((tag) => (
                  <Badge key={tag} variant="slate">
                    {tag}
                  </Badge>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  onClick={() => {
                    deleteJob(activeJobInModal.id);
                    setSelectedJob(null);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                  Hapus Lamaran
                </Button>

                <div className="flex items-center gap-2">
                  {activeJobInModal.url && (
                    <a
                      href={activeJobInModal.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Button type="button" variant="outline" size="sm">
                        <ExternalLink className="h-3.5 w-3.5" />
                        Buka Lowongan
                      </Button>
                    </a>
                  )}
                  <Button type="button" onClick={() => setSelectedJob(null)}>
                    Selesai
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
