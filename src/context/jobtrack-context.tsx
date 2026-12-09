"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  ActivityItem,
  CVState,
  JobApplication,
  JobStatus,
  UserProfile,
} from "@/types/jobtrack";
import {
  INITIAL_ACTIVITIES,
  INITIAL_CV,
  INITIAL_JOBS,
  INITIAL_PROFILE,
} from "@/data/seed";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useToast } from "@/components/ui/toast";

interface JobTrackContextValue {
  jobs: JobApplication[];
  activities: ActivityItem[];
  profile: UserProfile;
  cv: CVState;
  isHydrated: boolean;
  addJob: (job: Omit<JobApplication, "id">) => void;
  updateJob: (id: string, updates: Partial<JobApplication>) => void;
  moveJobStatus: (id: string, status: JobStatus) => void;
  deleteJob: (id: string) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  updateCV: (updates: Partial<CVState>) => void;
  addActivity: (activity: Omit<ActivityItem, "id" | "timestamp">) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = "jobtrack_saas_state_v2";
const COMPANY_COLORS = [
  "bg-indigo-600",
  "bg-emerald-600",
  "bg-slate-900",
  "bg-violet-600",
  "bg-sky-600",
  "bg-rose-600",
];

const JobTrackContext = createContext<JobTrackContextValue | null>(null);

const STATUS_LABELS: Record<JobStatus, string> = {
  wishlist: "Wishlist",
  applied: "Applied",
  test: "Psikotes / Tes",
  interview: "Interview",
  offer: "Offering",
  rejected: "Ditolak",
};

function companyInitialsOf(name: string) {
  const words = name.trim().split(/\s+/);
  return words.length >= 2
    ? `${words[0][0]}${words[1][0]}`.toUpperCase()
    : name.trim().slice(0, 2).toUpperCase() || "JT";
}

export function JobTrackProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const [jobs, setJobs] = useState<JobApplication[]>(INITIAL_JOBS);
  const [activities, setActivities] =
    useState<ActivityItem[]>(INITIAL_ACTIVITIES);
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [cv, setCV] = useState<CVState>(INITIAL_CV);
  const [isHydrated, setIsHydrated] = useState(false);
  const [supabaseUserId, setSupabaseUserId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadUserData(userId: string, userEmail?: string, metaName?: string) {
      if (!isSupabaseConfigured()) return;
      const supabase = createClient();
      setSupabaseUserId(userId);

      const [{ data: profileRow }, { data: appRows }] = await Promise.all([
        supabase
          .from("profiles")
          .select("*")
          .eq("user_id", userId)
          .maybeSingle(),
        supabase
          .from("applications")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false }),
      ]);

      if (!active) return;

      if (profileRow) {
        setProfile((prev) => ({
          ...prev,
          name:
            profileRow.full_name ||
            metaName ||
            userEmail?.split("@")[0] ||
            prev.name,
          email: userEmail || prev.email,
          targetRole: profileRow.target_role || prev.targetRole,
          skills:
            Array.isArray(profileRow.extracted_skills) &&
            profileRow.extracted_skills.length > 0
              ? profileRow.extracted_skills
              : prev.skills,
        }));
        if (profileRow.cv_text) {
          setCV((prev) => ({
            ...prev,
            rawText: profileRow.cv_text,
            targetJobTitle: profileRow.target_role || prev.targetJobTitle,
          }));
        }
      } else {
        setProfile((prev) => ({
          ...prev,
          name: metaName || userEmail?.split("@")[0] || prev.name,
          email: userEmail || prev.email,
        }));
      }

      if (Array.isArray(appRows)) {
        const mapped: JobApplication[] = appRows.map((row) => ({
          id: row.id,
          role: row.position,
          company: row.company_name,
          companyInitials: companyInitialsOf(row.company_name),
          companyColor:
            COMPANY_COLORS[row.company_name.length % COMPANY_COLORS.length],
          location: row.location || "Remote",
          workMode: "Remote",
          salary: row.salary_range || "Kompetitif",
          status: (row.status as JobStatus) || "wishlist",
          priority: "Medium",
          matchScore: row.match_score ?? 0,
          appliedDate: row.applied_date || "",
          notes: row.notes || undefined,
          jobDescription: row.job_description || undefined,
          aiFeedback: row.ai_feedback || undefined,
          url: row.job_url || undefined,
          tags: [],
        }));
        setJobs(mapped);
      }
    }

    async function hydrate() {
      if (isSupabaseConfigured()) {
        try {
          const supabase = createClient();
          const {
            data: { user },
          } = await supabase.auth.getUser();

          if (user && active) {
            await loadUserData(
              user.id,
              user.email,
              user.user_metadata?.full_name || user.user_metadata?.name
            );
            if (active) setIsHydrated(true);
            return;
          }
        } catch {
          // Fallback to localStorage if Supabase call fails
        }
      }

      // Fallback localStorage hydration
      if (!active) return;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.jobs)) setJobs(parsed.jobs);
          if (Array.isArray(parsed.activities)) setActivities(parsed.activities);
          if (parsed.profile) setProfile(parsed.profile);
          if (parsed.cv) setCV(parsed.cv);
        }
      } catch {
        // Ignore corrupted localStorage
      } finally {
        if (active) setIsHydrated(true);
      }
    }

    hydrate();

    let unsubscribe: (() => void) | undefined;
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!active) return;
        if (session?.user) {
          loadUserData(
            session.user.id,
            session.user.email,
            session.user.user_metadata?.full_name ||
              session.user.user_metadata?.name
          );
        } else {
          setSupabaseUserId(null);
        }
      });
      unsubscribe = () => subscription.unsubscribe();
    }

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  useEffect(() => {
    if (!isHydrated || supabaseUserId) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ jobs, activities, profile, cv })
      );
    } catch {
      // Ignore quota errors
    }
  }, [jobs, activities, profile, cv, isHydrated, supabaseUserId]);

  const addActivity = (activity: Omit<ActivityItem, "id" | "timestamp">) => {
    const newItem: ActivityItem = {
      ...activity,
      id: `act-${Date.now()}`,
      timestamp: "Baru saja",
    };
    setActivities((prev) => [newItem, ...prev].slice(0, 12));
  };

  const addJob = (job: Omit<JobApplication, "id">) => {
    const tempId = `job-${Date.now()}`;
    const newJob: JobApplication = {
      ...job,
      id: tempId,
    };
    setJobs((prev) => [newJob, ...prev]);
    addActivity({
      title: `Lamaran Ditambahkan — ${job.company}`,
      description: `${job.role} ditambahkan ke kolom ${STATUS_LABELS[job.status]}.`,
      type:
        job.status === "offer"
          ? "offer"
          : job.status === "interview"
            ? "interview"
            : "applied",
    });
    toast({
      title: "Lamaran berhasil disimpan",
      description: `${job.role} di ${job.company} masuk ke ${STATUS_LABELS[job.status]}.`,
      variant: "success",
    });

    if (supabaseUserId && isSupabaseConfigured()) {
      const supabase = createClient();
      supabase
        .from("applications")
        .insert({
          user_id: supabaseUserId,
          company_name: job.company,
          position: job.role,
          location: job.location,
          salary_range: job.salary,
          job_url: job.url || null,
          job_description: job.jobDescription || null,
          status: job.status,
          match_score: job.matchScore,
          applied_date: job.appliedDate,
          notes: job.notes || null,
        })
        .select("id")
        .single()
        .then(({ data }) => {
          if (data?.id) {
            setJobs((prev) =>
              prev.map((j) => (j.id === tempId ? { ...j, id: data.id } : j))
            );
          }
        });
    }
  };

  const updateJob = (id: string, updates: Partial<JobApplication>) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === id ? { ...j, ...updates } : j))
    );

    if (supabaseUserId && isSupabaseConfigured()) {
      const supabase = createClient();
      const dbUpdates: Record<string, unknown> = {};
      if (updates.company !== undefined) dbUpdates.company_name = updates.company;
      if (updates.role !== undefined) dbUpdates.position = updates.role;
      if (updates.location !== undefined) dbUpdates.location = updates.location;
      if (updates.salary !== undefined) dbUpdates.salary_range = updates.salary;
      if (updates.status !== undefined) dbUpdates.status = updates.status;
      if (updates.notes !== undefined) dbUpdates.notes = updates.notes;
      if (updates.url !== undefined) dbUpdates.job_url = updates.url;
      if (updates.matchScore !== undefined)
        dbUpdates.match_score = updates.matchScore;

      if (Object.keys(dbUpdates).length > 0) {
        supabase.from("applications").update(dbUpdates).eq("id", id).then();
      }
    }
  };

  const moveJobStatus = (id: string, status: JobStatus) => {
    const target = jobs.find((j) => j.id === id);
    if (!target || target.status === status) return;
    const previousStatus = target.status;

    // Optimistic UI update
    setJobs((prev) =>
      prev.map((j) => (j.id === id ? { ...j, status } : j))
    );
    addActivity({
      title: `Status Diperbarui — ${target.company}`,
      description: `${target.role} dipindahkan ke ${STATUS_LABELS[status]}.`,
      type:
        status === "offer"
          ? "offer"
          : status === "interview" || status === "test"
            ? "interview"
            : "applied",
    });

    toast({
      title: `Dipindahkan ke ${STATUS_LABELS[status]}`,
      description: `${target.role} — ${target.company}`,
      variant: "info",
    });

    if (supabaseUserId && isSupabaseConfigured()) {
      const supabase = createClient();
      supabase
        .from("applications")
        .update({ status })
        .eq("id", id)
        .then(({ error }) => {
          if (error) {
            // Rollback optimistic update if database write fails
            setJobs((prev) =>
              prev.map((j) =>
                j.id === id ? { ...j, status: previousStatus } : j
              )
            );
            toast({
              title: "Gagal memperbarui status di database",
              description: "Perubahan dikembalikan ke status sebelumnya.",
              variant: "error",
            });
          }
        });
    }
  };

  const deleteJob = (id: string) => {
    const target = jobs.find((j) => j.id === id);
    setJobs((prev) => prev.filter((j) => j.id !== id));
    if (target) {
      addActivity({
        title: `Lamaran Dihapus — ${target.company}`,
        description: `${target.role} dihapus dari papan pelacak.`,
        type: "note",
      });
      toast({
        title: "Lamaran dihapus",
        description: `${target.role} — ${target.company}`,
        variant: "info",
      });
    }

    if (supabaseUserId && isSupabaseConfigured()) {
      const supabase = createClient();
      supabase.from("applications").delete().eq("id", id).then();
    }
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...updates };
      if (supabaseUserId && isSupabaseConfigured()) {
        const supabase = createClient();
        supabase
          .from("profiles")
          .upsert(
            {
              user_id: supabaseUserId,
              full_name: next.name,
              target_role: next.targetRole,
              extracted_skills: next.skills,
            },
            { onConflict: "user_id" }
          )
          .then();
      }
      return next;
    });
  };

  const updateCV = (updates: Partial<CVState>) => {
    setCV((prev) => {
      const next = { ...prev, ...updates };
      if (supabaseUserId && isSupabaseConfigured() && updates.rawText !== undefined) {
        const supabase = createClient();
        supabase
          .from("profiles")
          .upsert(
            {
              user_id: supabaseUserId,
              cv_text: next.rawText,
              target_role: next.targetJobTitle,
            },
            { onConflict: "user_id" }
          )
          .then();
      }
      return next;
    });
  };

  const resetDemoData = () => {
    const emptyProfile: UserProfile = {
      name: supabaseUserId ? profile.name : "",
      email: supabaseUserId ? profile.email : "",
      headline: "",
      location: "",
      targetRole: "",
      expectedSalary: "",
      workPreference: "Remote",
      bio: "",
      skills: [],
      notifications: {
        interviewReminder: true,
        weeklyDigest: true,
        aiMatchAlerts: true,
        applicationUpdates: false,
      },
    };
    const emptyCV: CVState = {
      fileName: "Belum ada CV",
      lastUpdated: "-",
      rawText: "",
      targetJobTitle: "",
      jobDescription: "",
    };

    setJobs([]);
    setActivities([]);
    setProfile(emptyProfile);
    setCV(emptyCV);

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          jobs: [],
          activities: [],
          profile: emptyProfile,
          cv: emptyCV,
        })
      );
      localStorage.removeItem("jobtrack_ai_interview_v1");
      localStorage.removeItem("jobtrack_cv_builder_v1");
    } catch {
      // Ignore storage error
    }

    if (supabaseUserId && isSupabaseConfigured()) {
      const supabase = createClient();
      supabase
        .from("applications")
        .delete()
        .eq("user_id", supabaseUserId)
        .then();
      supabase
        .from("profiles")
        .upsert(
          {
            user_id: supabaseUserId,
            target_role: "",
            cv_text: "",
            extracted_skills: [],
          },
          { onConflict: "user_id" }
        )
        .then();
    }

    toast({
      title: "Semua data demo berhasil dihapus",
      description: "Workspace sekarang kosong dan siap Anda isi sendiri.",
      variant: "info",
    });
  };

  return (
    <JobTrackContext.Provider
      value={{
        jobs,
        activities,
        profile,
        cv,
        isHydrated,
        addJob,
        updateJob,
        moveJobStatus,
        deleteJob,
        updateProfile,
        updateCV,
        addActivity,
        resetDemoData,
      }}
    >
      {children}
    </JobTrackContext.Provider>
  );
}

export function useJobTrack() {
  const ctx = useContext(JobTrackContext);
  if (!ctx) {
    throw new Error("useJobTrack must be used within JobTrackProvider");
  }
  return ctx;
}
