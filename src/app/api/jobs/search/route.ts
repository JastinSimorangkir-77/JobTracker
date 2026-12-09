import { NextResponse } from "next/server";

export interface FoundJobItem {
  id: string;
  title: string;
  company: string;
  companyLogo?: string | null;
  location: string;
  workMode: "Remote" | "Hybrid" | "On-site";
  postedAt: string;
  salary: string;
  applyLink: string;
  publisher: string;
  description: string;
  matchScore: number;
}

export interface SmartLinkedInSearch {
  id: string;
  keyword: string;
  category: string;
  location: string;
  linkedinUrl: string;
  tip: string;
  isRemote?: boolean;
}

function isRapidApiConfigured(): boolean {
  const key = process.env.RAPIDAPI_KEY;
  return Boolean(key && key.trim().length > 10 && !key.includes("your-"));
}

function estimateMatchScore(
  jobTitle: string,
  jobDescription: string,
  cvText: string,
  skills: string[]
): number {
  const haystack = `${jobTitle} ${jobDescription}`.toLowerCase();
  const cvLower = cvText.toLowerCase();

  let matchedSkills = 0;
  const evalSkills = skills.filter(Boolean);
  for (const s of evalSkills) {
    if (haystack.includes(s.toLowerCase())) {
      matchedSkills++;
    }
  }

  // Title keyword overlap with CV
  const titleWords = jobTitle
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3);
  const titleHits = titleWords.filter((w) => cvLower.includes(w)).length;
  const titleRatio =
    titleWords.length > 0 ? titleHits / titleWords.length : 0.5;
  const skillRatio =
    evalSkills.length > 0
      ? Math.min(1, matchedSkills / Math.min(5, evalSkills.length))
      : 0.5;

  const raw = Math.round(52 + titleRatio * 24 + skillRatio * 21);
  return Math.max(55, Math.min(97, raw));
}

function formatPostedAt(isoOrText?: string | null): string {
  if (!isoOrText) return "Baru-baru ini";
  const parsed = new Date(isoOrText);
  if (Number.isNaN(parsed.getTime())) return String(isoOrText);
  const diffDays = Math.max(
    0,
    Math.floor((Date.now() - parsed.getTime()) / (1000 * 60 * 60 * 24))
  );
  if (diffDays === 0) return "Hari ini";
  if (diffDays === 1) return "Kemarin";
  if (diffDays < 7) return `${diffDays} hari lalu`;
  const weeks = Math.floor(diffDays / 7);
  return `${weeks} minggu lalu`;
}

function buildSmartLinkedInSearches(
  primaryQuery: string,
  location: string,
  recommendedKeywords: { keyword: string; category?: string; reason?: string }[],
  skills: string[]
): SmartLinkedInSearch[] {
  const loc = location.trim() || "Indonesia";
  const baseQuery = primaryQuery.trim() || recommendedKeywords[0]?.keyword || "Specialist";

  const seen = new Set<string>();
  const items: SmartLinkedInSearch[] = [];

  const pushSearch = (
    keyword: string,
    category: string,
    tip: string,
    isRemote = false
  ) => {
    const cleanKw = keyword.trim();
    if (!cleanKw || seen.has(`${cleanKw.toLowerCase()}-${isRemote}`)) return;
    seen.add(`${cleanKw.toLowerCase()}-${isRemote}`);

    const params = new URLSearchParams({
      keywords: cleanKw,
      location: loc,
    });
    if (isRemote) {
      params.set("f_WT", "2"); // LinkedIn Remote workplace filter
    }

    items.push({
      id: `smart-${items.length + 1}`,
      keyword: cleanKw,
      category,
      location: isRemote ? `${loc} (Remote)` : loc,
      linkedinUrl: `https://www.linkedin.com/jobs/search/?${params.toString()}`,
      tip,
      isRemote,
    });
  };

  pushSearch(
    baseQuery,
    "Pencarian Utama",
    "Tautan langsung ke lowongan LinkedIn sesuai kata kunci utama yang Anda pilih."
  );

  for (const rec of recommendedKeywords) {
    pushSearch(
      rec.keyword,
      rec.category || "Rekomendasi AI",
      rec.reason || "Kata kunci posisi yang direkomendasikan Gemini AI berdasarkan CV Anda."
    );
  }

  // Add a remote-filtered search
  pushSearch(
    baseQuery,
    "Filter Remote LinkedIn",
    "Menampilkan lowongan jarak jauh (Work From Anywhere / Remote) yang relevan dengan posisi target.",
    true
  );

  // Add a skill-combined search if skills exist
  if (skills.length >= 2) {
    pushSearch(
      `${baseQuery} ${skills[0]}`,
      "Kombinasi Skill Unggulan",
      `Mempersempit hasil LinkedIn dengan keahlian utama Anda (${skills[0]}).`
    );
  }

  return items.slice(0, 5);
}

interface JSearchRawItem {
  job_id?: string;
  job_title?: string;
  employer_name?: string;
  employer_logo?: string | null;
  job_city?: string | null;
  job_country?: string | null;
  job_is_remote?: boolean;
  job_posted_at_datetime_utc?: string | null;
  job_apply_link?: string;
  job_publisher?: string;
  job_description?: string;
  job_min_salary?: number | null;
  job_max_salary?: number | null;
  job_salary_currency?: string | null;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const query = String(body.query || "").trim();
    const location = String(body.location || "Indonesia").trim();
    const cvText = String(body.cvText || "");
    const skills: string[] = Array.isArray(body.skills) ? body.skills : [];
    const recommendedKeywords: {
      keyword: string;
      category?: string;
      reason?: string;
    }[] = Array.isArray(body.recommendedKeywords)
      ? body.recommendedKeywords
      : [];

    const searchQuery = query || recommendedKeywords[0]?.keyword || "Specialist";

    if (!isRapidApiConfigured()) {
      return NextResponse.json({
        mode: "fallback",
        fallbackReason:
          "Mode Pencarian Pintar LinkedIn aktif (RAPIDAPI_KEY belum dipasang di .env.local). Gunakan tautan terkurasi AI di bawah untuk langsung membuka hasil LinkedIn.",
        jobs: [],
        smartSearches: buildSmartLinkedInSearches(
          searchQuery,
          location,
          recommendedKeywords,
          skills
        ),
      });
    }

    // Primary Method: JSearch API via RapidAPI
    try {
      const url = new URL("https://jsearch.p.rapidapi.com/search");
      url.searchParams.set("query", `${searchQuery} in ${location}`);
      url.searchParams.set("page", "1");
      url.searchParams.set("num_pages", "1");
      url.searchParams.set("date_posted", "month");

      const apiRes = await fetch(url.toString(), {
        method: "GET",
        headers: {
          "x-rapidapi-key": process.env.RAPIDAPI_KEY!,
          "x-rapidapi-host": "jsearch.p.rapidapi.com",
        },
        cache: "no-store",
      });

      if (!apiRes.ok) {
        const reason =
          apiRes.status === 429
            ? "Kuota JSearch API sedang mencapai batas (429). Dialihkan otomatis ke Pencarian Pintar LinkedIn."
            : "Layanan JSearch API sedang tidak dapat diakses. Dialihkan otomatis ke Pencarian Pintar LinkedIn.";

        return NextResponse.json({
          mode: "fallback",
          fallbackReason: reason,
          jobs: [],
          smartSearches: buildSmartLinkedInSearches(
            searchQuery,
            location,
            recommendedKeywords,
            skills
          ),
        });
      }

      const json = await apiRes.json();
      const rawItems: JSearchRawItem[] = Array.isArray(json?.data)
        ? json.data
        : [];

      if (rawItems.length === 0) {
        return NextResponse.json({
          mode: "fallback",
          fallbackReason:
            "Belum ditemukan hasil langsung dari API untuk kombinasi kata kunci & lokasi ini. Gunakan Pencarian Pintar LinkedIn di bawah untuk jangkauan lebih luas.",
          jobs: [],
          smartSearches: buildSmartLinkedInSearches(
            searchQuery,
            location,
            recommendedKeywords,
            skills
          ),
        });
      }

      // Prioritize LinkedIn listings first
      const sorted = [...rawItems].sort((a, b) => {
        const aLinkedIn = (a.job_publisher || "")
          .toLowerCase()
          .includes("linkedin")
          ? 1
          : 0;
        const bLinkedIn = (b.job_publisher || "")
          .toLowerCase()
          .includes("linkedin")
          ? 1
          : 0;
        return bLinkedIn - aLinkedIn;
      });

      const jobs: FoundJobItem[] = sorted.slice(0, 12).map((item, idx) => {
        const title = item.job_title || searchQuery;
        const company = item.employer_name || "Perusahaan";
        const desc = item.job_description || "";
        const loc =
          [item.job_city, item.job_country].filter(Boolean).join(", ") ||
          location;
        const isHybrid = desc.toLowerCase().includes("hybrid");
        const workMode: "Remote" | "Hybrid" | "On-site" = item.job_is_remote
          ? "Remote"
          : isHybrid
            ? "Hybrid"
            : "On-site";

        let salary = "Kompetitif";
        if (item.job_min_salary && item.job_max_salary) {
          const curr = item.job_salary_currency || "USD";
          salary = `${curr} ${item.job_min_salary.toLocaleString()} - ${item.job_max_salary.toLocaleString()}`;
        }

        const linkedinSearchUrl = `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(`${title} ${company}`)}&location=${encodeURIComponent(loc)}`;

        return {
          id: item.job_id || `jsearch-${idx}-${Date.now()}`,
          title,
          company,
          companyLogo: item.employer_logo || null,
          location: loc,
          workMode,
          postedAt: formatPostedAt(item.job_posted_at_datetime_utc),
          salary,
          applyLink: item.job_apply_link || linkedinSearchUrl,
          publisher: item.job_publisher || "LinkedIn",
          description: desc.slice(0, 1600),
          matchScore: estimateMatchScore(title, desc, cvText, skills),
        };
      });

      return NextResponse.json({
        mode: "live",
        jobs,
        smartSearches: buildSmartLinkedInSearches(
          searchQuery,
          location,
          recommendedKeywords,
          skills
        ),
      });
    } catch (fetchErr) {
      console.error("JSearch fetch error, switching to fallback:", fetchErr);
      return NextResponse.json({
        mode: "fallback",
        fallbackReason:
          "Koneksi ke API pencarian lowongan gagal. Dialihkan otomatis ke Pencarian Pintar LinkedIn.",
        jobs: [],
        smartSearches: buildSmartLinkedInSearches(
          searchQuery,
          location,
          recommendedKeywords,
          skills
        ),
      });
    }
  } catch (err) {
    console.error("Error in /api/jobs/search:", err);
    return NextResponse.json(
      {
        mode: "fallback",
        fallbackReason:
          "Terjadi kendala saat mencari lowongan. Gunakan Pencarian Pintar LinkedIn berikut.",
        jobs: [],
        smartSearches: buildSmartLinkedInSearches(
          "Specialist",
          "Indonesia",
          [],
          []
        ),
      },
      { status: 200 }
    );
  }
}
