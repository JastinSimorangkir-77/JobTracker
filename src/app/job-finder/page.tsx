"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BookmarkCheck,
  BookmarkPlus,
  Building2,
  Check,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  Globe2,
  Info,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
import { useJobTrack } from "@/context/jobtrack-context";
import { useToast } from "@/components/ui/toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { RoleRecommendation } from "@/app/api/jobs/profile/route";
import type {
  FoundJobItem,
  PortalSearchCard,
  SearchScope,
} from "@/app/api/jobs/search/route";

const COMPANY_COLORS = [
  "bg-indigo-600",
  "bg-emerald-600",
  "bg-slate-900",
  "bg-violet-600",
  "bg-sky-600",
  "bg-rose-600",
];

function getInitials(company: string) {
  const words = company.trim().split(/\s+/);
  return words.length >= 2
    ? `${words[0][0]}${words[1][0]}`.toUpperCase()
    : company.trim().slice(0, 2).toUpperCase() || "LN";
}

export default function JobFinderPage() {
  const { cv, profile, jobs: trackedJobs, addJob, isHydrated } = useJobTrack();
  const { toast } = useToast();

  // Extracted CV Search Profile
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [recommendations, setRecommendations] = useState<RoleRecommendation[]>(
    []
  );
  const [keySkills, setKeySkills] = useState<string[]>([]);
  const [hasCv, setHasCv] = useState(true);
  const [profileAiPowered, setProfileAiPowered] = useState(false);

  // Scope Toggle ("indonesia" default vs "global_remote") + Search Inputs
  const [scope, setScope] = useState<SearchScope>("indonesia");
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("Indonesia");

  // Search Results
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [activeResultScope, setActiveResultScope] =
    useState<SearchScope>("indonesia");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [foundJobs, setFoundJobs] = useState<FoundJobItem[]>([]);
  const [portalCards, setPortalCards] = useState<PortalSearchCard[]>([]);

  // Local saved/copied state
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadSearchProfile = useCallback(async () => {
    try {
      const res = await fetch("/api/jobs/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cvText: cv.rawText,
          skills: profile.skills,
          targetRole: profile.targetRole,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        const recs: RoleRecommendation[] = Array.isArray(data.recommendations)
          ? data.recommendations
          : [];
        setRecommendations(recs);
        setKeySkills(Array.isArray(data.keySkills) ? data.keySkills : []);
        setHasCv(Boolean(data.hasCv));
        setProfileAiPowered(Boolean(data.aiPowered));
        if (recs[0]?.keyword) {
          setQuery((prev) => prev || recs[0].keyword);
        }
        if (data.suggestedLocation) {
          setLocation((prev) =>
            prev === "Indonesia" ? data.suggestedLocation : prev
          );
        }
      }
    } catch {
      // Graceful fallback
    } finally {
      setIsLoadingProfile(false);
    }
  }, [cv.rawText, profile.skills, profile.targetRole]);

  useEffect(() => {
    if (!isHydrated) return;
    let active = true;
    Promise.resolve().then(() => {
      if (active) {
        void loadSearchProfile();
      }
    });
    return () => {
      active = false;
    };
  }, [isHydrated, loadSearchProfile]);

  const handleRefreshProfile = () => {
    setIsLoadingProfile(true);
    void loadSearchProfile();
  };

  const handleScopeChange = (nextScope: SearchScope) => {
    setScope(nextScope);
    setHasSearched(false);
    setFoundJobs([]);
    setPortalCards([]);
    setStatusMessage(null);
    if (nextScope === "global_remote") {
      setLocation("Remote Global");
    } else if (location === "Remote Global") {
      setLocation("Indonesia");
    }
  };

  const handleSearchJobs = async (overrideQuery?: string) => {
    const activeQuery = (overrideQuery ?? query).trim();
    if (!activeQuery) {
      toast({
        title: "Masukkan kata kunci posisi",
        description: "Pilih salah satu rekomendasi AI atau ketik posisi target.",
        variant: "info",
      });
      return;
    }

    setIsSearching(true);
    try {
      const res = await fetch("/api/jobs/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scope,
          query: activeQuery,
          location:
            location.trim() ||
            (scope === "indonesia" ? "Indonesia" : "Remote Global"),
          cvText: cv.rawText,
          skills: keySkills.length > 0 ? keySkills : profile.skills,
          recommendedKeywords: recommendations,
        }),
      });
      const data = await res.json();

      setHasSearched(true);
      setActiveResultScope(
        data.scope === "global_remote" ? "global_remote" : "indonesia"
      );
      setStatusMessage(data.infoNote || null);
      setFoundJobs(Array.isArray(data.jobs) ? data.jobs : []);
      setPortalCards(Array.isArray(data.portalCards) ? data.portalCards : []);

      if (scope === "indonesia") {
        toast({
          title: `${data.portalCards?.length || 10} rekomendasi portal Indonesia siap`,
          description:
            data.jobs?.length > 0
              ? `Ditambah ${data.jobs.length} lowongan lokal Indonesia.`
              : `Buka langsung di LinkedIn, Glints, JobStreet, atau Kalibrr.`,
          variant: "success",
        });
      } else {
        toast({
          title: `${data.jobs?.length || 0} lowongan Remote Luar Negeri ditemukan`,
          description: `Sumber: Arbeitnow & JSearch Global.`,
          variant: data.jobs?.length > 0 ? "success" : "info",
        });
      }
    } catch {
      setHasSearched(true);
      setStatusMessage(
        "Tidak dapat terhubung ke server pencarian saat ini. Silakan coba lagi."
      );
    } finally {
      setIsSearching(false);
    }
  };

  const isJobTracked = (id: string, title: string, company: string) => {
    if (savedIds[id]) return true;
    return trackedJobs.some(
      (j) =>
        j.role.toLowerCase() === title.toLowerCase() &&
        j.company.toLowerCase() === company.toLowerCase()
    );
  };

  const handleSaveLiveJob = (job: FoundJobItem) => {
    if (isJobTracked(job.id, job.title, job.company)) return;

    addJob({
      role: job.title,
      company: job.company,
      companyInitials: getInitials(job.company),
      companyColor: COMPANY_COLORS[job.company.length % COMPANY_COLORS.length],
      location: job.location,
      workMode: job.workMode,
      salary: job.salary || "Kompetitif",
      status: "wishlist",
      priority: job.matchScore >= 85 ? "High" : "Medium",
      matchScore: job.matchScore,
      appliedDate: new Date().toISOString().split("T")[0],
      url: job.applyLink,
      jobDescription: job.description,
      notes: `Ditemukan lewat Cari Lowongan AI (${job.publisher}).`,
      tags: keySkills.slice(0, 3),
    });

    setSavedIds((prev) => ({ ...prev, [job.id]: true }));
    toast({
      title: "Berhasil disimpan ke Wishlist Job Board!",
      description: `${job.title} — ${job.company} telah masuk ke kolom Wishlist.`,
      variant: "success",
    });
  };

  const handleSavePortalTarget = (card: PortalSearchCard) => {
    const targetCompany = `${card.portal} (${card.location})`;
    if (isJobTracked(card.id, card.keyword, targetCompany)) return;

    addJob({
      role: card.keyword,
      company: targetCompany,
      companyInitials: card.portal.slice(0, 2).toUpperCase(),
      companyColor:
        card.portal === "LinkedIn"
          ? "bg-indigo-600"
          : card.portal === "Glints"
            ? "bg-sky-600"
            : card.portal === "JobStreet"
              ? "bg-amber-600"
              : "bg-emerald-600",
      location: card.location,
      workMode: card.isRemote ? "Remote" : "On-site",
      salary: "Sesuai Lowongan",
      status: "wishlist",
      priority: card.matchScore >= 85 ? "High" : "Medium",
      matchScore: card.matchScore,
      appliedDate: new Date().toISOString().split("T")[0],
      url: card.url,
      notes: `Target pencarian ${card.portal} (${card.category}): ${card.tip}`,
      tags: keySkills.slice(0, 3),
    });

    setSavedIds((prev) => ({ ...prev, [card.id]: true }));
    toast({
      title: "Berhasil disimpan ke Wishlist Job Board!",
      description: `Target "${card.keyword}" di ${card.portal} masuk ke kolom Wishlist.`,
      variant: "success",
    });
  };

  const handleCopyKeyword = async (id: string, keyword: string) => {
    try {
      await navigator.clipboard.writeText(keyword);
      setCopiedId(id);
      toast({
        title: "Keyword disalin",
        description: `"${keyword}" siap ditempel di portal kerja.`,
        variant: "success",
      });
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast({ title: "Gagal menyalin keyword", variant: "error" });
    }
  };

  return (
    <div className="space-y-6">
      {/* Scope Switcher: Lowongan Indonesia (Default) vs Remote Luar Negeri */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => handleScopeChange("indonesia")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer",
              scope === "indonesia"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-950"
            )}
          >
            <MapPin className="h-4 w-4" />
            Lowongan Indonesia
          </button>
          <button
            type="button"
            onClick={() => handleScopeChange("global_remote")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer",
              scope === "global_remote"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-950"
            )}
          >
            <Globe2 className="h-4 w-4" />
            Remote Luar Negeri
          </button>
        </div>

        <p className="text-xs text-slate-500 px-1">
          {scope === "indonesia"
            ? "Fokus hasil lokal Indonesia (LinkedIn, Glints, JobStreet, Kalibrr & JSearch ID)"
            : "Lowongan remote internasional dari Arbeitnow Global & JSearch"}
        </p>
      </div>

      {/* Top Card: AI CV Search Profile & Search Form */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between space-y-0">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle>Profil Pencarian Otomatis dari CV</CardTitle>
                {!isLoadingProfile && (
                  <Badge variant={profileAiPowered ? "default" : "slate"}>
                    {profileAiPowered ? "Gemini 2.5 Flash" : "Profil Dasar"}
                  </Badge>
                )}
              </div>
              <CardDescription className="mt-0.5">
                Kata kunci posisi &amp; skill inti diekstrak otomatis dari CV
                utama Anda.
              </CardDescription>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRefreshProfile}
            disabled={isLoadingProfile}
            className="self-start sm:self-center shrink-0"
          >
            <RefreshCw
              className={cn(
                "h-3.5 w-3.5",
                isLoadingProfile && "animate-spin"
              )}
            />
            Perbarui dari CV
          </Button>
        </CardHeader>

        <CardContent className="space-y-5">
          {!hasCv && !isLoadingProfile && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  Anda belum menyimpan CV Utama. Unggah PDF CV atau buat lewat{" "}
                  <strong>AI CV Builder</strong> agar rekomendasi posisi jauh
                  lebih akurat.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link href="/cv-matcher">
                  <Button size="sm" variant="outline" className="bg-white h-8">
                    Upload CV
                  </Button>
                </Link>
                <Link href="/cv-builder">
                  <Button size="sm" className="h-8">
                    AI CV Builder
                  </Button>
                </Link>
              </div>
            </div>
          )}

          {/* 3 AI Recommended Keywords */}
          {isLoadingProfile ? (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <Skeleton className="h-24 rounded-xl" />
                <Skeleton className="h-24 rounded-xl" />
                <Skeleton className="h-24 rounded-xl" />
              </div>
              <Skeleton className="h-8 w-2/3 rounded-lg" />
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  3 Rekomendasi Posisi Paling Sesuai (Klik untuk Memilih)
                </p>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  {recommendations.map((rec, idx) => {
                    const isSelected =
                      query.trim().toLowerCase() === rec.keyword.toLowerCase();
                    return (
                      <button
                        key={`${rec.keyword}-${idx}`}
                        type="button"
                        onClick={() => setQuery(rec.keyword)}
                        className={cn(
                          "rounded-xl border p-3.5 text-left transition-all cursor-pointer",
                          isSelected
                            ? "border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/15"
                            : "border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Badge
                            variant={isSelected ? "default" : "outline"}
                            className="text-[10px]"
                          >
                            {rec.category}
                          </Badge>
                          {isSelected && (
                            <Check className="h-3.5 w-3.5 text-indigo-600" />
                          )}
                        </div>
                        <p className="mt-2 text-sm font-bold text-slate-900">
                          {rec.keyword}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          {rec.reason}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {keySkills.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-medium text-slate-500 mr-1">
                    Skill Nilai Jual:
                  </span>
                  {keySkills.map((skill) => (
                    <Badge key={skill} variant="emerald">
                      {skill}
                    </Badge>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Search Inputs & CTA */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearchJobs();
            }}
            className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 md:grid-cols-12"
          >
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Kata kunci posisi (cth. Programmer, Marketing, HRD)"
                className="pl-9 h-10"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div className="relative md:col-span-4">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder={
                  scope === "indonesia"
                    ? "Kota/wilayah (cth. Bogor, Jakarta, Indonesia)"
                    : "Remote Global"
                }
                className="pl-9 h-10"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                disabled={scope === "global_remote"}
              />
            </div>

            <div className="md:col-span-3">
              <Button
                type="submit"
                className="h-10 w-full gap-2"
                disabled={isSearching}
              >
                {isSearching ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Mencari...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Cari Lowongan Sekarang
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Loading Skeleton */}
      {isSearching && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="h-11 w-11 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
              <Skeleton className="h-12 w-full" />
              <div className="flex justify-between pt-2">
                <Skeleton className="h-8 w-36" />
                <Skeleton className="h-8 w-44" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Idle State */}
      {!isSearching && !hasSearched && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/80 bg-white/70 py-14 px-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            {scope === "indonesia" ? (
              <MapPin className="h-5 w-5" />
            ) : (
              <Globe2 className="h-5 w-5" />
            )}
          </div>
          <h3 className="mt-3 text-base font-bold text-slate-900">
            {scope === "indonesia"
              ? "Cari Lowongan Kerja di Indonesia"
              : "Cari Lowongan Remote Luar Negeri / Global"}
          </h3>
          <p className="mt-1 max-w-md text-xs sm:text-sm text-slate-500">
            {scope === "indonesia"
              ? "Pilih kata kunci dan kota di Indonesia, lalu klik Cari Lowongan Sekarang untuk mendapatkan 10 rekomendasi portal Indonesia & lowongan lokal."
              : "Klik Cari Lowongan Sekarang untuk mengambil daftar lowongan kerja remote internasional terbaru dari Arbeitnow & JSearch."}
          </p>
        </div>
      )}

      {/* Info Banner */}
      {!isSearching && hasSearched && statusMessage && (
        <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200/80 bg-indigo-50/70 p-3.5 text-xs text-indigo-950">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-indigo-600" />
          <p className="leading-relaxed">{statusMessage}</p>
        </div>
      )}

      {/* LIVE API JOBS (JSearch ID in Indonesia mode, OR Arbeitnow+JSearch in Global Remote mode) */}
      {!isSearching && hasSearched && foundJobs.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold text-slate-900">
              {activeResultScope === "indonesia"
                ? `Lowongan Terdeteksi di Indonesia (${foundJobs.length})`
                : `Lowongan Remote Luar Negeri (${foundJobs.length})`}
            </h3>
            <Badge variant="emerald">
              {activeResultScope === "indonesia"
                ? "JSearch Indonesia (ID)"
                : "Arbeitnow & JSearch Global"}
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {foundJobs.map((job) => {
              const saved = isJobTracked(job.id, job.title, job.company);
              const scoreVariant = job.matchScore >= 80 ? "emerald" : "amber";
              return (
                <Card
                  key={job.id}
                  className="flex flex-col justify-between transition-shadow hover:shadow-md"
                >
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {job.companyLogo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={job.companyLogo}
                            alt={job.company}
                            className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 object-contain bg-white p-1"
                          />
                        ) : (
                          <div
                            className={cn(
                              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white",
                              COMPANY_COLORS[
                                job.company.length % COMPANY_COLORS.length
                              ]
                            )}
                          >
                            {getInitials(job.company)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h4 className="truncate text-sm font-bold text-slate-950">
                            {job.title}
                          </h4>
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <Building2 className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{job.company}</span>
                          </p>
                        </div>
                      </div>

                      <Badge
                        variant={scoreVariant}
                        className="shrink-0 font-semibold tabular-nums"
                      >
                        {job.matchScore}% Match
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {job.location}
                      </span>
                      <span>•</span>
                      <Badge variant="outline" className="text-[11px]">
                        {job.workMode}
                      </Badge>
                      <span>•</span>
                      <Badge variant="slate" className="text-[11px]">
                        {job.publisher}
                      </Badge>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {job.postedAt}
                      </span>
                    </div>

                    {job.description && (
                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                        {job.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                      <a href={job.applyLink} target="_blank" rel="noreferrer">
                        <Button variant="outline" size="sm" className="gap-1.5">
                          <ExternalLink className="h-3.5 w-3.5 text-indigo-600" />
                          Lihat Detail / Lamar
                        </Button>
                      </a>

                      <Button
                        type="button"
                        size="sm"
                        variant={saved ? "outline" : "default"}
                        disabled={saved}
                        onClick={() => handleSaveLiveJob(job)}
                        className={cn(
                          "gap-1.5",
                          saved &&
                            "border-emerald-200 bg-emerald-50 text-emerald-700 opacity-100"
                        )}
                      >
                        {saved ? (
                          <>
                            <BookmarkCheck className="h-3.5 w-3.5 text-emerald-600" />
                            Tersimpan ✓
                          </>
                        ) : (
                          <>
                            <BookmarkPlus className="h-3.5 w-3.5" />
                            + Simpan ke Job Board
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* 10 KARTU REKOMENDASI PORTAL INDONESIA (LinkedIn, Glints, JobStreet, Kalibrr) */}
      {!isSearching &&
        hasSearched &&
        activeResultScope === "indonesia" &&
        portalCards.length > 0 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Rekomendasi Pencarian Langsung Portal Indonesia (
                  {portalCards.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Klik untuk membuka lowongan aktif di LinkedIn, Glints,
                  JobStreet, atau Kalibrr Indonesia — atau simpan sebagai target
                  di Wishlist Job Board.
                </p>
              </div>
              <Badge variant="default">Terkurasi Gemini AI</Badge>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {portalCards.map((item) => {
                const targetCompany = `${item.portal} (${item.location})`;
                const saved = isJobTracked(
                  item.id,
                  item.keyword,
                  targetCompany
                );
                const portalBadgeVariant =
                  item.portal === "LinkedIn"
                    ? "default"
                    : item.portal === "Glints"
                      ? "sky"
                      : item.portal === "JobStreet"
                        ? "amber"
                        : "emerald";

                return (
                  <Card
                    key={item.id}
                    className="flex flex-col justify-between transition-shadow hover:shadow-md"
                  >
                    <CardContent className="p-5 space-y-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant={portalBadgeVariant}>
                              {item.portal} Indonesia
                            </Badge>
                            <Badge variant="outline" className="text-[10px]">
                              {item.category}
                            </Badge>
                          </div>
                          <h4 className="text-base font-bold text-slate-950 pt-1">
                            {item.keyword}
                          </h4>
                          <p className="inline-flex items-center gap-1 text-xs text-slate-500">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" />
                            {item.location}
                          </p>
                        </div>

                        <Badge
                          variant={
                            item.matchScore >= 80 ? "emerald" : "amber"
                          }
                          className="shrink-0 font-semibold tabular-nums"
                        >
                          {item.matchScore}% Match
                        </Badge>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.tip}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                        <div className="flex items-center gap-1.5">
                          <a href={item.url} target="_blank" rel="noreferrer">
                            <Button
                              variant="outline"
                              size="sm"
                              className="gap-1.5 text-xs"
                            >
                              <ExternalLink className="h-3.5 w-3.5 text-indigo-600" />
                              Buka Lowongan di {item.portal}
                            </Button>
                          </a>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            title="Salin kata kunci"
                            onClick={() =>
                              handleCopyKeyword(item.id, item.keyword)
                            }
                          >
                            {copiedId === item.id ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5 text-slate-400" />
                            )}
                          </Button>
                        </div>

                        <Button
                          type="button"
                          size="sm"
                          variant={saved ? "outline" : "default"}
                          disabled={saved}
                          onClick={() => handleSavePortalTarget(item)}
                          className={cn(
                            "gap-1.5 text-xs",
                            saved &&
                              "border-emerald-200 bg-emerald-50 text-emerald-700 opacity-100"
                          )}
                        >
                          {saved ? (
                            <>
                              <BookmarkCheck className="h-3.5 w-3.5 text-emerald-600" />
                              Tersimpan ✓
                            </>
                          ) : (
                            <>
                              <BookmarkPlus className="h-3.5 w-3.5" />
                              + Simpan Target ke Job Board
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
    </div>
  );
}
