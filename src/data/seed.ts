import { ActivityItem, CVState, JobApplication, UserProfile } from "@/types/jobtrack";

export const INITIAL_JOBS: JobApplication[] = [
  {
    id: "job-1",
    role: "Product Marketing Manager",
    company: "BrandPulse Media",
    companyInitials: "BP",
    companyColor: "bg-indigo-600",
    location: "Jakarta Selatan",
    workMode: "Hybrid",
    salary: "Rp 22jt - Rp 28jt/bln",
    status: "offer",
    priority: "High",
    matchScore: 94,
    appliedDate: "2026-11-18",
    nextStep: "Final Compensation Review — Besok 10:00",
    notes: "Tim sangat terkesan dengan studi kasus strategi peluncuran kampanye Q4.",
    url: "https://example.com/careers",
    tags: ["Campaign Strategy", "Brand", "Analytics"],
  },
  {
    id: "job-2",
    role: "Financial Analyst",
    company: "Nusantara Capital",
    companyInitials: "NC",
    companyColor: "bg-slate-900",
    location: "Jakarta Pusat",
    workMode: "On-site",
    salary: "Rp 18jt - Rp 24jt/bln",
    status: "interview",
    priority: "High",
    matchScore: 91,
    appliedDate: "2026-11-24",
    nextStep: "Studi Kasus Valuasi & Presentasi — 8 Des",
    notes: "Sudah lolos psikotes dan interview awal bersama HR Manager.",
    url: "https://example.com/careers",
    tags: ["Financial Modeling", "Excel", "Forecasting"],
  },
  {
    id: "job-3",
    role: "HR Business Partner",
    company: "Sinar Digital Group",
    companyInitials: "SD",
    companyColor: "bg-emerald-600",
    location: "Remote (Indonesia)",
    workMode: "Remote",
    salary: "Rp 20jt - Rp 26jt/bln",
    status: "interview",
    priority: "High",
    matchScore: 88,
    appliedDate: "2026-11-26",
    nextStep: "User Interview dengan Head of People",
    notes: "Fokus pada talent retention, performance review, dan budaya kerja.",
    tags: ["People Ops", "Recruitment", "Employee Relations"],
  },
  {
    id: "job-4",
    role: "UI/UX Designer",
    company: "Kreasi Studio",
    companyInitials: "KS",
    companyColor: "bg-violet-600",
    location: "Bandung (Hybrid)",
    workMode: "Hybrid",
    salary: "Rp 14jt - Rp 19jt/bln",
    status: "applied",
    priority: "High",
    matchScore: 86,
    appliedDate: "2026-11-25",
    nextStep: "Menunggu hasil review portofolio",
    notes: "Mengirimkan portofolio redesign aplikasi layanan pelanggan.",
    tags: ["Figma", "User Research", "Prototyping"],
  },
  {
    id: "job-5",
    role: "Operations & Supply Chain Lead",
    company: "LogiFast Indonesia",
    companyInitials: "LF",
    companyColor: "bg-sky-600",
    location: "Tangerang / BSD",
    workMode: "On-site",
    salary: "Rp 19jt - Rp 25jt/bln",
    status: "test",
    priority: "Medium",
    matchScore: 82,
    appliedDate: "2026-12-02",
    nextStep: "Psikotes & Tes Logika Online — 9 Des",
    notes: "Link tes sudah diterima via email HR, durasi 60 menit.",
    tags: ["Operations", "Logistics", "Vendor Management"],
  },
  {
    id: "job-6",
    role: "Business Development Executive",
    company: "MitraGlobal Solusi",
    companyInitials: "MG",
    companyColor: "bg-zinc-800",
    location: "Remote",
    workMode: "Remote",
    salary: "Rp 15jt - Rp 22jt/bln",
    status: "wishlist",
    priority: "High",
    matchScore: 89,
    appliedDate: "2026-12-04",
    nextStep: "Siapkan pitch deck kemitraan B2B",
    notes: "Perlu menyesuaikan CV dengan penekanan pada pencapaian target penjualan.",
    tags: ["B2B Sales", "Negotiation", "CRM"],
  },
  {
    id: "job-7",
    role: "Content & Social Media Strategist",
    company: "RuangKarya",
    companyInitials: "RK",
    companyColor: "bg-rose-600",
    location: "Jakarta / Remote",
    workMode: "Remote",
    salary: "Rp 11jt - Rp 15jt/bln",
    status: "wishlist",
    priority: "Medium",
    matchScore: 84,
    appliedDate: "2026-12-05",
    nextStep: "Lengkapi portofolio kampanye konten",
    tags: ["Copywriting", "Social Media", "SEO"],
  },
  {
    id: "job-8",
    role: "Account Executive",
    company: "Niaga Jaya",
    companyInitials: "NJ",
    companyColor: "bg-pink-600",
    location: "Surabaya",
    workMode: "On-site",
    salary: "Rp 10jt - Rp 14jt/bln",
    status: "rejected",
    priority: "Low",
    matchScore: 72,
    appliedDate: "2026-11-10",
    notes: "Posisi ditutup karena penyesuaian struktur tim cabang.",
    tags: ["Client Relations", "Sales", "Presentation"],
  },
];

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: "act-1",
    title: "Offer Diterima — BrandPulse Media",
    description: "Status lamaran Product Marketing Manager berpindah ke Offer.",
    timestamp: "2 jam lalu",
    type: "offer",
  },
  {
    id: "act-2",
    title: "Jadwal Interview — Nusantara Capital",
    description: "Studi Kasus Valuasi & Presentasi dijadwalkan untuk 8 Des.",
    timestamp: "Kemarin",
    type: "interview",
  },
  {
    id: "act-3",
    title: "Analisis CV Selesai",
    description: "Skor kecocokan ATS meningkat menjadi 91% untuk posisi target.",
    timestamp: "2 hari lalu",
    type: "cv",
  },
  {
    id: "act-4",
    title: "Lamaran Terkirim — Kreasi Studio",
    description: "CV & Cover Letter dikirim untuk posisi UI/UX Designer.",
    timestamp: "4 hari lalu",
    type: "applied",
  },
];

export const INITIAL_PROFILE: UserProfile = {
  name: "Nadia Kusuma",
  email: "nadia.kusuma@jobtrack.id",
  headline: "Marketing & Business Operations Specialist",
  location: "Jakarta, Indonesia",
  targetRole: "Marketing / Operations Manager",
  expectedSalary: "Rp 20jt - Rp 30jt / bln",
  workPreference: "Hybrid",
  bio: "Profesional berpengalaman 5+ tahun dalam strategi pemasaran, manajemen proyek lintas tim, analisis data bisnis, dan pengembangan kemitraan strategis.",
  skills: [
    "Project Management",
    "Campaign Strategy",
    "Data Analysis",
    "Stakeholder Communication",
    "Budgeting",
    "Negotiation",
    "CRM",
    "Public Speaking",
  ],
  notifications: {
    interviewReminder: true,
    weeklyDigest: true,
    aiMatchAlerts: true,
    applicationUpdates: false,
  },
};

export const INITIAL_CV: CVState = {
  fileName: "CV_Nadia_Kusuma_2026.pdf",
  lastUpdated: "5 Des 2026",
  targetJobTitle: "Product Marketing Manager",
  rawText: `NADIA KUSUMA
Marketing & Business Operations Specialist | Jakarta, Indonesia

RINGKASAN
Profesional berpengalaman 5+ tahun dalam merancang strategi pertumbuhan bisnis, kampanye pemasaran terintegrasi, dan koordinasi operasional lintas departemen. Terbukti meningkatkan akuisisi pelanggan sebesar 32% serta efisiensi anggaran operasional hingga 20%.

PENGALAMAN KERJA
Senior Marketing Specialist — MitraKarya Group (2023 - Sekarang)
- Mengelola strategi peluncuran produk dan kampanye omnichannel dengan anggaran tahunan Rp 2M+.
- Menganalisis performa kampanye menggunakan Data Analysis dan CRM untuk meningkatkan retensi pelanggan sebesar 25%.
- Berkoordinasi dengan tim Sales, Design, dan Operations dalam menyusun materi komunikasi brand.

Business Operations Associate — Sinar Niaga (2021 - 2023)
- Memimpin proyek optimalisasi proses kerja dan vendor management di 4 kota besar.
- Menyusun laporan KPI mingguan, budgeting, serta presentasi strategis untuk manajemen puncak.

KEAHLIAN UTAMA
Project Management, Campaign Strategy, Data Analysis, Budgeting, Negotiation, Stakeholder Communication, CRM, Copywriting, Microsoft Excel, Public Speaking, Leadership.`,
  jobDescription: `Kami mencari Product Marketing Manager yang strategis dan kolaboratif untuk memimpin peluncuran produk serta pertumbuhan pasar kami.

Tanggung Jawab:
- Merancang dan mengeksekusi Campaign Strategy untuk peluncuran produk baru maupun peningkatan adopsi pasar.
- Melakukan riset pasar, analisis kompetitor, dan Data Analysis untuk menentukan positioning produk.
- Mengelola Budgeting pemasaran serta berkolaborasi erat dengan tim Sales, Product, dan Design.
- Membangun materi presentasi, Copywriting, dan komunikasi efektif kepada pemangku kepentingan (Stakeholder Communication).

Kualifikasi:
- Pengalaman 3+ tahun di bidang Marketing, Brand, atau Business Operations.
- Menguasai Project Management, CRM, Microsoft Excel, dan analisis metrik kinerja.
- Memiliki kemampuan Negotiation, Leadership, dan Public Speaking yang baik.`,
};
