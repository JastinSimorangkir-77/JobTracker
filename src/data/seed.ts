import { ActivityItem, CVState, JobApplication, UserProfile } from "@/types/jobtrack";

export const INITIAL_JOBS: JobApplication[] = [
  {
    id: "job-1",
    role: "Senior Frontend Engineer",
    company: "Linear Labs",
    companyInitials: "LL",
    companyColor: "bg-indigo-600",
    location: "Remote (Global)",
    workMode: "Remote",
    salary: "$145k - $175k",
    status: "offer",
    priority: "High",
    matchScore: 94,
    appliedDate: "2026-11-18",
    nextStep: "Final Compensation Review — Besok 10:00",
    notes: "Tim sangat terkesan dengan demo arsitektur state & performa UI.",
    url: "https://linear.app/careers",
    tags: ["Next.js", "TypeScript", "Design Systems"],
  },
  {
    id: "job-2",
    role: "Product Engineer",
    company: "Vercel",
    companyInitials: "VC",
    companyColor: "bg-slate-900",
    location: "Remote (APAC)",
    workMode: "Remote",
    salary: "$130k - $160k",
    status: "interview",
    priority: "High",
    matchScore: 91,
    appliedDate: "2026-11-24",
    nextStep: "System Design & UI Architecture — 8 Des",
    notes: "Sudah lolos technical screening dengan skor tinggi pada App Router.",
    url: "https://vercel.com/careers",
    tags: ["React", "Next.js", "Edge"],
  },
  {
    id: "job-3",
    role: "Lead UI Engineer",
    company: "GoTo Financial",
    companyInitials: "GT",
    companyColor: "bg-emerald-600",
    location: "Jakarta Selatan",
    workMode: "Hybrid",
    salary: "Rp 42jt - Rp 55jt/bln",
    status: "interview",
    priority: "High",
    matchScore: 88,
    appliedDate: "2026-11-26",
    nextStep: "User Interview dengan VP of Engineering",
    notes: "Fokus pada aksesibilitas, micro-interactions, dan skalabilitas dashboard.",
    tags: ["TypeScript", "Tailwind", "Fintech"],
  },
  {
    id: "job-4",
    role: "Fullstack TypeScript Developer",
    company: "Stripe",
    companyInitials: "ST",
    companyColor: "bg-violet-600",
    location: "Singapore (Hybrid)",
    workMode: "Hybrid",
    salary: "SGD 11k - 14k/bln",
    status: "applied",
    priority: "High",
    matchScore: 86,
    appliedDate: "2026-12-01",
    nextStep: "Menunggu hasil review recruiter",
    notes: "Mengirimkan cover letter yang disesuaikan dengan payment dashboard.",
    tags: ["TypeScript", "Node.js", "Payments"],
  },
  {
    id: "job-5",
    role: "Frontend Architect",
    company: "Traveloka",
    companyInitials: "TV",
    companyColor: "bg-sky-600",
    location: "Tangerang / BSD",
    workMode: "Hybrid",
    salary: "Rp 38jt - Rp 48jt/bln",
    status: "applied",
    priority: "Medium",
    matchScore: 82,
    appliedDate: "2026-12-02",
    nextStep: "Follow up HR pada 9 Des",
    tags: ["React", "Performance", "Web Vitals"],
  },
  {
    id: "job-6",
    role: "Staff Frontend Engineer",
    company: "Notion",
    companyInitials: "NT",
    companyColor: "bg-zinc-800",
    location: "Remote",
    workMode: "Remote",
    salary: "$155k - $185k",
    status: "wishlist",
    priority: "High",
    matchScore: 89,
    appliedDate: "2026-12-04",
    nextStep: "Siapkan portofolio rich-text editor",
    notes: "Perlu menyesuaikan CV dengan penekanan pada collaborative editing.",
    tags: ["Editor", "TypeScript", "UX"],
  },
  {
    id: "job-7",
    role: "Design Engineer",
    company: "Raycast",
    companyInitials: "RC",
    companyColor: "bg-rose-600",
    location: "Remote (EU/Global)",
    workMode: "Remote",
    salary: "$125k - $150k",
    status: "wishlist",
    priority: "Medium",
    matchScore: 84,
    appliedDate: "2026-12-05",
    nextStep: "Lengkapi studi kasus command palette",
    tags: ["Design", "Keyboard-first", "React"],
  },
  {
    id: "job-8",
    role: "Frontend Engineer",
    company: "Bukalapak",
    companyInitials: "BL",
    companyColor: "bg-pink-600",
    location: "Jakarta",
    workMode: "On-site",
    salary: "Rp 28jt - Rp 34jt/bln",
    status: "rejected",
    priority: "Low",
    matchScore: 72,
    appliedDate: "2026-11-10",
    notes: "Posisi ditutup karena restrukturisasi internal tim.",
    tags: ["Vue", "React", "E-commerce"],
  },
];

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: "act-1",
    title: "Offer Diterima — Linear Labs",
    description: "Status lamaran Senior Frontend Engineer berpindah ke Offer.",
    timestamp: "2 jam lalu",
    type: "offer",
  },
  {
    id: "act-2",
    title: "Jadwal Interview — Vercel",
    description: "System Design & UI Architecture dijadwalkan untuk 8 Des.",
    timestamp: "Kemarin",
    type: "interview",
  },
  {
    id: "act-3",
    title: "Analisis CV Selesai",
    description: "Skor kecocokan ATS meningkat menjadi 91% untuk target Product Engineer.",
    timestamp: "2 hari lalu",
    type: "cv",
  },
  {
    id: "act-4",
    title: "Lamaran Terkirim — Stripe",
    description: "CV & Cover Letter dikirim untuk Fullstack TypeScript Developer.",
    timestamp: "4 hari lalu",
    type: "applied",
  },
];

export const INITIAL_PROFILE: UserProfile = {
  name: "Raka Pratama",
  email: "raka.pratama@jobtrack.id",
  headline: "Senior Frontend & Product Engineer",
  location: "Jakarta, Indonesia",
  targetRole: "Staff / Senior Frontend Engineer",
  expectedSalary: "Rp 40jt - Rp 60jt / bln",
  workPreference: "Remote",
  bio: "Product-minded engineer dengan 6+ tahun pengalaman membangun aplikasi SaaS modern menggunakan Next.js, TypeScript, Tailwind CSS, dan Design Systems.",
  skills: [
    "Next.js",
    "TypeScript",
    "React 19",
    "Tailwind CSS",
    "Design Systems",
    "Node.js",
    "GraphQL",
    "Web Performance",
  ],
  notifications: {
    interviewReminder: true,
    weeklyDigest: true,
    aiMatchAlerts: true,
    applicationUpdates: false,
  },
};

export const INITIAL_CV: CVState = {
  fileName: "CV_Raka_Pratama_2026.pdf",
  lastUpdated: "5 Des 2026",
  targetJobTitle: "Senior Frontend Engineer — SaaS Platform",
  rawText: `RAKA PRATAMA
Senior Frontend & Product Engineer | Jakarta, Indonesia

RINGKASAN
Product-minded Frontend Engineer dengan 6+ tahun pengalaman merancang dan mengembangkan aplikasi web SaaS berkinerja tinggi menggunakan Next.js (App Router), TypeScript, React, dan Tailwind CSS. Berpengalaman memimpin pengembangan Design System yang meningkatkan konsistensi UI serta mempercepat delivery fitur hingga 35%.

PENGALAMAN KERJA
Senior Frontend Engineer — FinScale Tech (2023 - Sekarang)
- Membangun dashboard analitik real-time dengan Next.js, TypeScript, dan Shadcn UI untuk 120.000+ pengguna aktif bulanan.
- Mengoptimalkan Core Web Vitals (LCP < 1.2s) melalui code-splitting, React Server Components, dan caching terstruktur.
- Memimpin migrasi Design System internal dan mentoring 4 frontend engineer.

Frontend Engineer — KaryaCloud (2020 - 2023)
- Mengembangkan Kanban workflow builder interaktif dengan dukungan drag-and-drop dan keyboard shortcuts.
- Berkolaborasi erat dengan Product Manager dan UI/UX Designer untuk meningkatkan konversi onboarding sebesar 22%.

KEAHLIAN TEKNIS
Next.js, React, TypeScript, JavaScript, Tailwind CSS, Shadcn UI, REST API, GraphQL, Git, CI/CD, Testing (Playwright, Vitest), Accessibility (WCAG).`,
  jobDescription: `Kami mencari Senior Frontend Engineer untuk membangun generasi terbaru produk SaaS produktivitas kami.

Tanggung Jawab:
- Mengembangkan antarmuka web modern yang cepat, bersih, dan responsif menggunakan Next.js App Router, TypeScript, dan Tailwind CSS.
- Merancang komponen UI reusable dan Design System yang konsisten.
- Mengoptimalkan performa aplikasi web (Core Web Vitals) serta aksesibilitas.
- Bekerja sama dengan tim Product & Design dalam iterasi cepat.

Kualifikasi:
- Pengalaman 4+ tahun dengan React, TypeScript, dan Next.js.
- Menguasai Tailwind CSS, state management modern, dan REST/GraphQL API.
- Memiliki kepekaan desain (design sensibility) yang kuat seperti Linear atau Notion.
- Pengalaman dengan automated testing (Playwright / Vitest) dan CI/CD.`,
};
