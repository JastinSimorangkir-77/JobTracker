export interface CVExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  description: string;
}

export interface CVEducationItem {
  id: string;
  institution: string;
  major: string;
  graduationYear: string;
  achievement: string;
}

export interface CVCertificationItem {
  id: string;
  name: string;
  issuer: string;
  year: string;
}

export interface CVBuilderData {
  personal: {
    fullName: string;
    targetRole: string;
    email: string;
    phone: string;
    city: string;
    linkedin: string;
    portfolio: string;
  };
  summary: string;
  experiences: CVExperienceItem[];
  educations: CVEducationItem[];
  hardSkills: string[];
  softSkills: string[];
  certifications: CVCertificationItem[];
}

export const EMPTY_CV_BUILDER_DATA: CVBuilderData = {
  personal: {
    fullName: "",
    targetRole: "",
    email: "",
    phone: "",
    city: "",
    linkedin: "",
    portfolio: "",
  },
  summary: "",
  experiences: [],
  educations: [],
  hardSkills: [],
  softSkills: [],
  certifications: [],
};

export const DEFAULT_CV_BUILDER_DATA: CVBuilderData = {
  personal: {
    fullName: "Nadia Kusuma",
    targetRole: "Marketing & Business Operations Specialist",
    email: "nadia.kusuma@email.com",
    phone: "+62 812-3456-7890",
    city: "Jakarta, Indonesia",
    linkedin: "linkedin.com/in/nadiakusuma",
    portfolio: "nadiakusuma.id",
  },
  summary:
    "Profesional berpengalaman 5+ tahun dalam strategi pemasaran, manajemen proyek lintas divisi, dan analisis operasional. Terbukti meningkatkan akuisisi pelanggan sebesar 32% serta mengoptimalkan efisiensi anggaran hingga 20% melalui pendekatan berbasis data.",
  experiences: [
    {
      id: "exp-1",
      company: "MitraKarya Group",
      role: "Senior Marketing Specialist",
      period: "Jan 2023 - Sekarang",
      description:
        "- Memimpin perencanaan dan eksekusi kampanye peluncuran produk lintas kanal dengan anggaran tahunan Rp 2M+.\n- Menganalisis performa kampanye dan data CRM yang berhasil meningkatkan retensi pelanggan sebesar 25%.\n- Berkolaborasi dengan tim Sales, Desain, dan Operasional untuk menyelaraskan pesan brand di 5 lini produk.",
    },
    {
      id: "exp-2",
      company: "Sinar Niaga Indonesia",
      role: "Business Operations Associate",
      period: "Mar 2021 - Des 2022",
      description:
        "- Mengelola koordinasi vendor dan optimalisasi alur kerja operasional di 4 cabang utama.\n- Menyusun laporan KPI mingguan, proyeksi anggaran, dan presentasi evaluasi untuk manajemen puncak.",
    },
  ],
  educations: [
    {
      id: "edu-1",
      institution: "Universitas Indonesia",
      major: "S1 Manajemen Bisnis",
      graduationYear: "2020",
      achievement: "IPK 3.78 / 4.00 — Cum Laude",
    },
  ],
  hardSkills: [
    "Project Management",
    "Campaign Strategy",
    "Data Analysis",
    "Microsoft Excel",
    "Budgeting",
    "CRM",
  ],
  softSkills: [
    "Leadership",
    "Negotiation",
    "Public Speaking",
    "Stakeholder Communication",
  ],
  certifications: [
    {
      id: "cert-1",
      name: "Google Project Management Professional Certificate",
      issuer: "Coursera / Google",
      year: "2024",
    },
  ],
};
