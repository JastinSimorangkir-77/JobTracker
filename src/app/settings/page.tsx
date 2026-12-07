"use client";

import React, { useState } from "react";
import {
  Bell,
  CheckCircle2,
  Plus,
  RotateCcw,
  Save,
  User,
  X,
} from "lucide-react";
import { useJobTrack } from "@/context/jobtrack-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { UserProfile, WorkMode } from "@/types/jobtrack";

export default function SettingsPage() {
  const { toast } = useToast();
  const { profile, updateProfile, resetDemoData } = useJobTrack();

  const [draft, setDraft] = useState<UserProfile | null>(null);
  const form = draft ?? profile;
  const [newSkill, setNewSkill] = useState("");
  const [savedBanner, setSavedBanner] = useState(false);

  const setForm = (
    updater: UserProfile | ((prev: UserProfile) => UserProfile)
  ) => {
    setDraft((prev) => {
      const base = prev ?? profile;
      return typeof updater === "function" ? updater(base) : updater;
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(form);
    setDraft(null);
    setSavedBanner(true);
    toast({
      title: "Pengaturan profil disimpan",
      description: "Perubahan telah diterapkan ke seluruh workspace.",
      variant: "success",
    });
    setTimeout(() => setSavedBanner(false), 3000);
  };

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed || form.skills.includes(trimmed)) return;
    setForm((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }));
    setNewSkill("");
  };

  const handleRemoveSkill = (skill: string) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const initials =
    form.name
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      {/* Save Notification Banner */}
      {savedBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          Pengaturan profil berhasil disimpan dan diterapkan ke seluruh workspace.
        </div>
      )}

      {/* Profile Header Card */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-bold text-white shadow-sm">
              {initials}
            </div>
            <div>
              <CardTitle className="text-lg">{form.name}</CardTitle>
              <CardDescription>{form.headline}</CardDescription>
            </div>
          </div>
          <Button type="submit" className="gap-2 self-start sm:self-center">
            <Save className="h-4 w-4" />
            Simpan Perubahan
          </Button>
        </CardHeader>
      </Card>

      {/* Personal & Career Info */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-indigo-600" />
            <CardTitle>Informasi Pribadi &amp; Target Karier</CardTitle>
          </div>
          <CardDescription>
            Data ini digunakan di Topbar, analisis CV, serta generator Cover Letter.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                Nama Lengkap
              </label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                Alamat Email
              </label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                Headline Profesional
              </label>
              <Input
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                Lokasi Domisili
              </label>
              <Input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                Target Posisi
              </label>
              <Input
                value={form.targetRole}
                onChange={(e) =>
                  setForm({ ...form, targetRole: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                Ekspektasi Gaji
              </label>
              <Input
                value={form.expectedSalary}
                onChange={(e) =>
                  setForm({ ...form, expectedSalary: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                Preferensi Kerja
              </label>
              <Select
                value={form.workPreference}
                onChange={(e) =>
                  setForm({
                    ...form,
                    workPreference: e.target.value as WorkMode,
                  })
                }
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700">
              Ringkasan Profil (Bio)
            </label>
            <Textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </div>

          {/* Skills Manager */}
          <div className="space-y-2 pt-1">
            <label className="text-xs font-medium text-slate-700">
              Keahlian Utama (Skills)
            </label>
            <div className="flex flex-wrap gap-2">
              {form.skills.map((skill) => (
                <Badge key={skill} variant="default" className="gap-1.5 py-1">
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="rounded-full hover:bg-indigo-200/70 p-0.5 cursor-pointer"
                    aria-label={`Hapus ${skill}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2 max-w-sm pt-1">
              <Input
                placeholder="Tambah keahlian (cth. Excel, Negosiasi, Manajemen Proyek)"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddSkill}
                className="shrink-0"
              >
                <Plus className="h-4 w-4" />
                Tambah
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-indigo-600" />
            <CardTitle>Preferensi Notifikasi</CardTitle>
          </div>
          <CardDescription>
            Atur pengingat otomatis agar tidak melewatkan jadwal penting.
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-slate-100">
          {[
            {
              key: "interviewReminder" as const,
              title: "Pengingat Jadwal Interview",
              desc: "Kirim notifikasi 24 jam & 1 jam sebelum sesi interview dimulai.",
            },
            {
              key: "aiMatchAlerts" as const,
              title: "Rekomendasi Kecocokan AI",
              desc: "Beritahu saat skor kecocokan CV dapat ditingkatkan untuk lowongan target.",
            },
            {
              key: "weeklyDigest" as const,
              title: "Ringkasan Mingguan",
              desc: "Laporan statistik lamaran dan progres pipeline setiap Senin pagi.",
            },
            {
              key: "applicationUpdates" as const,
              title: "Pengingat Follow-up Lamaran",
              desc: "Ingatkan untuk melakukan follow-up jika lamaran belum direspons > 7 hari.",
            },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
            >
              <div>
                <p className="text-sm font-medium text-slate-900">
                  {item.title}
                </p>
                <p className="text-xs text-slate-500">{item.desc}</p>
              </div>
              <Switch
                checked={form.notifications[item.key]}
                onCheckedChange={(checked) =>
                  setForm((prev) => ({
                    ...prev,
                    notifications: {
                      ...prev.notifications,
                      [item.key]: checked,
                    },
                  }))
                }
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Workspace Data Reset */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <CardTitle>Kosongkan Data Workspace</CardTitle>
            <CardDescription>
              Hapus seluruh data lamaran, aktivitas, CV, dan skill demo agar
              workspace menjadi kosong dan siap Anda isi sendiri.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              resetDemoData();
              setDraft(null);
            }}
            className="gap-2 text-rose-600 hover:bg-rose-50 hover:text-rose-700 border-rose-200 self-start sm:self-center"
          >
            <RotateCcw className="h-4 w-4" />
            Reset &amp; Kosongkan Data
          </Button>
        </CardHeader>
      </Card>
    </form>
  );
}
