"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useJobTrack } from "@/context/jobtrack-context";
import { JobStatus, Priority, WorkMode } from "@/types/jobtrack";

interface AddJobModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultStatus?: JobStatus;
}

const COMPANY_COLORS = [
  "bg-indigo-600",
  "bg-emerald-600",
  "bg-slate-900",
  "bg-violet-600",
  "bg-sky-600",
  "bg-rose-600",
];

export function AddJobModal({
  open,
  onOpenChange,
  defaultStatus = "wishlist",
}: AddJobModalProps) {
  const { addJob } = useJobTrack();
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("Jakarta / Remote");
  const [workMode, setWorkMode] = useState<WorkMode>("Remote");
  const [salary, setSalary] = useState("");
  const [statusOverride, setStatusOverride] = useState<JobStatus | null>(null);
  const status = statusOverride ?? defaultStatus;
  const [priority, setPriority] = useState<Priority>("High");
  const [url, setUrl] = useState("");
  const [tagsInput, setTagsInput] = useState("Manajemen Proyek, Komunikasi");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!role.trim() || !company.trim()) return;

    const words = company.trim().split(/\s+/);
    const initials =
      words.length >= 2
        ? `${words[0][0]}${words[1][0]}`.toUpperCase()
        : company.trim().slice(0, 2).toUpperCase();

    const colorIndex = company.trim().length % COMPANY_COLORS.length;

    addJob({
      role: role.trim(),
      company: company.trim(),
      companyInitials: initials,
      companyColor: COMPANY_COLORS[colorIndex],
      location: location.trim() || "Remote",
      workMode,
      salary: salary.trim() || "Kompetitif",
      status,
      priority,
      matchScore: Math.floor(78 + Math.random() * 18),
      appliedDate: new Date().toISOString().split("T")[0],
      url: url.trim() || undefined,
      notes: notes.trim() || undefined,
      tags: tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 4),
    });

    setRole("");
    setCompany("");
    setSalary("");
    setUrl("");
    setNotes("");
    setStatusOverride(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>Tambah Lamaran Baru</DialogTitle>
          <DialogDescription>
            Catat peluang kerja baru ke dalam pipeline pelacakan Anda.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                Posisi / Role *
              </label>
              <Input
                required
                placeholder="cth. Marketing Manager, Staff HR, Akuntan"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                Perusahaan *
              </label>
              <Input
                required
                placeholder="cth. Bank Mandiri, Unilever, Pertamina"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                Lokasi
              </label>
              <Input
                placeholder="cth. Jakarta / Remote"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                Estimasi Gaji
              </label>
              <Input
                placeholder="cth. Rp 12jt - Rp 18jt/bln"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                Status
              </label>
              <Select
                value={status}
                onChange={(e) => setStatusOverride(e.target.value as JobStatus)}
              >
                <option value="wishlist">Wishlist</option>
                <option value="applied">Applied</option>
                <option value="test">Psikotes / Tes</option>
                <option value="interview">Interview</option>
                <option value="offer">Offering</option>
                <option value="rejected">Ditolak</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                Mode Kerja
              </label>
              <Select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value as WorkMode)}
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                Prioritas
              </label>
              <Select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                Tags Keahlian (pisahkan koma)
              </label>
              <Input
                placeholder="Manajemen Proyek, Excel, Negosiasi..."
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                URL Lowongan (opsional)
              </label>
              <Input
                type="url"
                placeholder="https://linkedin.com/jobs/..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700">
              Catatan
            </label>
            <Textarea
              rows={2}
              placeholder="Catatan interview, kontak recruiter, atau link lowongan..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit">Simpan Lamaran</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
