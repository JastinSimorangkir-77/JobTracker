"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { KanbanSquare, List, Plus, Search, Trash2 } from "lucide-react";
import { useJobTrack } from "@/context/jobtrack-context";
import { JobApplication, JobStatus } from "@/types/jobtrack";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { AddJobModal } from "@/components/jobs/add-job-modal";
import {
  KanbanColumn,
  KanbanColumnMeta,
} from "@/components/jobs/kanban-column";
import { KanbanCardContent } from "@/components/jobs/kanban-card";
import { JobDetailDrawer } from "@/components/jobs/job-detail-drawer";
import { cn } from "@/lib/utils";

const COLUMNS: KanbanColumnMeta[] = [
  {
    id: "wishlist",
    title: "Wishlist",
    dotColor: "bg-slate-400",
    badgeVariant: "slate",
  },
  {
    id: "applied",
    title: "Applied",
    dotColor: "bg-indigo-600",
    badgeVariant: "default",
  },
  {
    id: "test",
    title: "Psikotes / Tes",
    dotColor: "bg-sky-500",
    badgeVariant: "sky",
  },
  {
    id: "interview",
    title: "Interview",
    dotColor: "bg-amber-500",
    badgeVariant: "amber",
  },
  {
    id: "offer",
    title: "Offering",
    dotColor: "bg-emerald-500",
    badgeVariant: "emerald",
  },
  {
    id: "rejected",
    title: "Ditolak",
    dotColor: "bg-rose-500",
    badgeVariant: "rose",
  },
];

export default function JobBoardPage() {
  const { jobs, isHydrated, moveJobStatus, updateJob, deleteJob } =
    useJobTrack();

  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [searchQuery, setSearchQuery] = useState("");
  const [workModeFilter, setWorkModeFilter] = useState<string>("All");
  const [priorityFilter, setPriorityFilter] = useState<string>("All");

  const [activeDragJob, setActiveDragJob] = useState<JobApplication | null>(
    null
  );
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addDefaultStatus, setAddDefaultStatus] =
    useState<JobStatus>("wishlist");
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active || typeof window === "undefined") return;
      const params = new URLSearchParams(window.location.search);
      const jobParam = params.get("job");
      if (jobParam) {
        setSelectedJobId(jobParam);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Require 6px movement before starting drag so normal clicks open the detail drawer
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    })
  );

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

  const handleDragStart = (event: DragStartEvent) => {
    const dragged = jobs.find((j) => j.id === event.active.id) || null;
    setActiveDragJob(dragged);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragJob(null);

    if (!over) return;
    const jobId = String(active.id);
    const targetStatus = over.id as JobStatus;

    if (COLUMNS.some((c) => c.id === targetStatus)) {
      moveJobStatus(jobId, targetStatus);
    }
  };

  const activeJobInDrawer = selectedJobId
    ? jobs.find((j) => j.id === selectedJobId) || null
    : null;

  if (!isHydrated) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <div className="flex gap-4 overflow-x-auto pb-4">
          {COLUMNS.map((col) => (
            <div
              key={col.id}
              className="w-[290px] shrink-0 space-y-3 rounded-2xl border border-slate-200/80 bg-slate-100/60 p-3"
            >
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-28 w-full rounded-xl" />
              <Skeleton className="h-28 w-full rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    );
  }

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
            Tambah Lamaran
          </Button>
        </div>
      </div>

      {/* Kanban View with @dnd-kit */}
      {viewMode === "kanban" ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 overflow-x-auto pb-4">
            {COLUMNS.map((col) => {
              const colJobs = filteredJobs.filter((j) => j.status === col.id);
              return (
                <KanbanColumn
                  key={col.id}
                  column={col}
                  jobs={colJobs}
                  onAddClick={handleOpenAddForColumn}
                  onSelectJob={(job) => setSelectedJobId(job.id)}
                />
              );
            })}
          </div>

          <DragOverlay dropAnimation={{ duration: 180, easing: "ease-out" }}>
            {activeDragJob ? (
              <KanbanCardContent job={activeDragJob} isOverlay />
            ) : null}
          </DragOverlay>
        </DndContext>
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
                  <th className="px-4 py-3.5">Estimasi Gaji</th>
                  <th className="px-4 py-3.5">Match</th>
                  <th className="px-4 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredJobs.map((job) => {
                  const colMeta =
                    COLUMNS.find((c) => c.id === job.status) || COLUMNS[0];
                  return (
                    <tr
                      key={job.id}
                      onClick={() => setSelectedJobId(job.id)}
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
                            <p className="text-xs text-slate-500">
                              {job.company}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td
                        className="px-4 py-3.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Select
                          className="h-8 w-36 text-xs"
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
                          {job.matchScore > 0 ? `${job.matchScore}%` : "—"}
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

      {/* Slide-over Detail Drawer */}
      <JobDetailDrawer
        job={activeJobInDrawer}
        columns={COLUMNS}
        onClose={() => setSelectedJobId(null)}
        onMoveStatus={moveJobStatus}
        onUpdate={updateJob}
        onDelete={deleteJob}
      />
    </div>
  );
}
