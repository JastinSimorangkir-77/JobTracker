"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Compass,
  FilePenLine,
  KanbanSquare,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useJobTrack } from "@/context/jobtrack-context";
import { AddJobModal } from "@/components/jobs/add-job-modal";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const NAV_ITEMS = [
  {
    href: "/dashboard",
    label: "Dashboard",
    subtitle: "Ringkasan & Analitik Lamaran",
    icon: LayoutDashboard,
  },
  {
    href: "/job-board",
    label: "Job Board",
    subtitle: "Kanban Pelacak Lamaran",
    icon: KanbanSquare,
  },
  {
    href: "/job-finder",
    label: "Cari Lowongan AI",
    subtitle: "Rekomendasi Lowongan LinkedIn dari CV",
    icon: Compass,
  },
  {
    href: "/cv-matcher",
    label: "CV & AI Matcher",
    subtitle: "Analisis CV & Generator Cover Letter",
    icon: Sparkles,
  },
  {
    href: "/cv-builder",
    label: "AI CV Builder",
    subtitle: "Buat CV ATS-Friendly & Unduh PDF",
    icon: FilePenLine,
  },
  {
    href: "/settings",
    label: "Pengaturan Profil",
    subtitle: "Preferensi Akun & Karier",
    icon: Settings,
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, jobs, activities } = useJobTrack();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const isStandalonePage =
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/auth");

  if (isStandalonePage) {
    return <>{children}</>;
  }

  const handleSignOut = async () => {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push("/login");
    router.refresh();
  };

  const activeNav =
    NAV_ITEMS.find((item) => item.href === pathname) || NAV_ITEMS[0];

  const initials =
    profile.name
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  const activeCount = jobs.filter(
    (j) => j.status === "applied" || j.status === "interview"
  ).length;

  return (
    <div className="min-h-screen flex text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200/80 bg-white transition-all duration-200 ease-in-out lg:static",
          collapsed ? "lg:w-[74px]" : "lg:w-64",
          mobileOpen ? "w-64 translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Brand Header */}
        <div
          className={cn(
            "flex h-16 items-center border-b border-slate-200/80 px-4",
            collapsed ? "lg:justify-center lg:px-2" : "justify-between"
          )}
        >
          <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
              <Briefcase className="h-4.5 w-4.5" />
            </div>
            {!collapsed && (
              <div className="flex flex-col truncate">
                <span className="text-[15px] font-bold tracking-tight text-slate-900 leading-none">
                  JobTrack
                </span>
                <span className="text-[11px] font-medium text-slate-400 mt-1">
                  Career Workspace
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 p-3">
          {!collapsed && (
            <p className="px-2.5 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Menu Utama
            </p>
          )}
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                  isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900",
                  collapsed && "lg:justify-center lg:px-0"
                )}
              >
                <Icon
                  className={cn(
                    "h-[18px] w-[18px] shrink-0 transition-colors",
                    isActive
                      ? "text-indigo-600"
                      : "text-slate-400 group-hover:text-slate-700"
                  )}
                />
                {!collapsed && (
                  <span className="truncate">{item.label}</span>
                )}
                {!collapsed && item.href === "/job-board" && (
                  <span
                    className={cn(
                      "ml-auto rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                      isActive
                        ? "bg-indigo-100 text-indigo-700"
                        : "bg-slate-100 text-slate-600"
                    )}
                  >
                    {jobs.length}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Summary & Collapse Toggle */}
        <div className="border-t border-slate-200/80 p-3 space-y-2.5">
          {!collapsed && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3">
              <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                <span>Pipeline Aktif</span>
                <span className="text-emerald-600 font-semibold tabular-nums">
                  {activeCount} Proses
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                Terus pantau jadwal interview & follow-up mingguan Anda.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className={cn(
              "hidden lg:flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer",
              collapsed && "justify-center px-0"
            )}
            aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4" />
                <span>Ciutkan Sidebar</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            title={collapsed ? "Keluar" : undefined}
            className={cn(
              "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer",
              collapsed && "lg:justify-center lg:px-0"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Keluar</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
              aria-label="Buka navigasi"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base sm:text-lg font-bold tracking-tight text-slate-900">
                {activeNav.label}
              </h1>
              <p className="hidden sm:block truncate text-xs text-slate-500">
                {activeNav.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Button
              size="sm"
              onClick={() => setAddModalOpen(true)}
              className="gap-1.5"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Tambah Lamaran</span>
              <span className="sm:hidden">Tambah</span>
            </Button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                aria-label="Notifikasi"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white" />
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setNotifOpen(false)}
                  />
                  <div className="absolute right-0 z-50 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <span className="text-xs font-semibold text-slate-900">
                        Aktivitas Terbaru
                      </span>
                      <span className="text-[11px] font-medium text-indigo-600">
                        {activities.length} pembaruan
                      </span>
                    </div>
                    <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                      {activities.slice(0, 5).map((act) => (
                        <div
                          key={act.id}
                          className="rounded-lg p-2 hover:bg-slate-50 transition-colors"
                        >
                          <p className="text-xs font-medium text-slate-900">
                            {act.title}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                            {act.description}
                          </p>
                          <span className="text-[10px] text-slate-400 mt-1 block">
                            {act.timestamp}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* User Profile Pill */}
            <Link
              href="/settings"
              className="flex items-center gap-2.5 rounded-lg border border-slate-200/80 bg-white py-1 pl-1.5 pr-2.5 hover:bg-slate-50 transition-colors"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 text-xs font-semibold text-white">
                {initials}
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-xs font-semibold text-slate-900 leading-none">
                  {profile.name || "Pengguna Baru"}
                </span>
                <span className="text-[11px] text-slate-500 mt-0.5 leading-none max-w-[120px] truncate">
                  {profile.headline || "Lengkapi profil"}
                </span>
              </div>
            </Link>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1400px]">{children}</div>
        </main>
      </div>

      <AddJobModal open={addModalOpen} onOpenChange={setAddModalOpen} />
    </div>
  );
}
