import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";
import { JobTrackProvider } from "@/context/jobtrack-context";
import { AppShell } from "@/components/layout/app-shell";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "JobTrack — Modern AI Career & Job Application Tracker",
  description:
    "Platform SaaS modern untuk melacak lamaran kerja lintas profesi, analisis kecocokan CV dengan Gemini AI, dan AI CV Builder ATS-friendly.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full text-slate-900 font-sans">
        <ToastProvider>
          <JobTrackProvider>
            <AppShell>{children}</AppShell>
          </JobTrackProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
