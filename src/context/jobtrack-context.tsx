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

const JobTrackContext = createContext<JobTrackContextValue | null>(null);

const STATUS_LABELS: Record<JobStatus, string> = {
  wishlist: "Wishlist",
  applied: "Dilamar",
  interview: "Interview",
  offer: "Offer",
  rejected: "Ditolak",
};

export function JobTrackProvider({ children }: { children: React.ReactNode }) {
  const [jobs, setJobs] = useState<JobApplication[]>(INITIAL_JOBS);
  const [activities, setActivities] =
    useState<ActivityItem[]>(INITIAL_ACTIVITIES);
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [cv, setCV] = useState<CVState>(INITIAL_CV);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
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
        // Fallback to seed data if localStorage is corrupted
      } finally {
        setIsHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ jobs, activities, profile, cv })
      );
    } catch {
      // Ignore quota errors
    }
  }, [jobs, activities, profile, cv, isHydrated]);

  const addActivity = (activity: Omit<ActivityItem, "id" | "timestamp">) => {
    const newItem: ActivityItem = {
      ...activity,
      id: `act-${Date.now()}`,
      timestamp: "Baru saja",
    };
    setActivities((prev) => [newItem, ...prev].slice(0, 12));
  };

  const addJob = (job: Omit<JobApplication, "id">) => {
    const newJob: JobApplication = {
      ...job,
      id: `job-${Date.now()}`,
    };
    setJobs((prev) => [newJob, ...prev]);
    addActivity({
      title: `Lamaran Ditambahkan — ${job.company}`,
      description: `${job.role} ditambahkan ke kolom ${STATUS_LABELS[job.status]}.`,
      type: job.status === "offer" ? "offer" : job.status === "interview" ? "interview" : "applied",
    });
  };

  const updateJob = (id: string, updates: Partial<JobApplication>) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === id ? { ...j, ...updates } : j))
    );
  };

  const moveJobStatus = (id: string, status: JobStatus) => {
    const target = jobs.find((j) => j.id === id);
    if (!target || target.status === status) return;
    setJobs((prev) =>
      prev.map((j) => (j.id === id ? { ...j, status } : j))
    );
    addActivity({
      title: `Status Diperbarui — ${target.company}`,
      description: `${target.role} dipindahkan ke ${STATUS_LABELS[status]}.`,
      type:
        status === "offer"
          ? "offer"
          : status === "interview"
            ? "interview"
            : "applied",
    });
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
    }
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  };

  const updateCV = (updates: Partial<CVState>) => {
    setCV((prev) => ({ ...prev, ...updates }));
  };

  const resetDemoData = () => {
    setJobs(INITIAL_JOBS);
    setActivities(INITIAL_ACTIVITIES);
    setProfile(INITIAL_PROFILE);
    setCV(INITIAL_CV);
    localStorage.removeItem(STORAGE_KEY);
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
