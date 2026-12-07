export type JobStatus =
  | "wishlist"
  | "applied"
  | "test"
  | "interview"
  | "offer"
  | "rejected";

export type WorkMode = "Remote" | "Hybrid" | "On-site";
export type Priority = "High" | "Medium" | "Low";

export interface JobApplication {
  id: string;
  role: string;
  company: string;
  companyInitials: string;
  companyColor: string;
  location: string;
  workMode: WorkMode;
  salary: string;
  status: JobStatus;
  priority: Priority;
  matchScore: number;
  appliedDate: string;
  nextStep?: string;
  notes?: string;
  jobDescription?: string;
  aiFeedback?: string;
  url?: string;
  tags: string[];
}

export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: "applied" | "interview" | "offer" | "cv" | "note";
}

export interface UserProfile {
  name: string;
  email: string;
  headline: string;
  location: string;
  targetRole: string;
  expectedSalary: string;
  workPreference: WorkMode;
  bio: string;
  skills: string[];
  notifications: {
    interviewReminder: boolean;
    weeklyDigest: boolean;
    aiMatchAlerts: boolean;
    applicationUpdates: boolean;
  };
}

export interface CVState {
  fileName: string;
  lastUpdated: string;
  rawText: string;
  targetJobTitle: string;
  jobDescription: string;
}
