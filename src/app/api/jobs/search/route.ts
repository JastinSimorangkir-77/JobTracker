import { NextResponse } from "next/server";
import {
  getGeminiModel,
  isGeminiConfigured,
  safeParseJson,
} from "@/lib/ai/gemini";

export type SearchScope = "indonesia" | "global_remote";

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

export interface PortalSearchCard {
  id: string;
  portal: "LinkedIn" | "Glints" | "JobStreet" | "Kalibrr";
  keyword: string;
  category: string;
  location: string;
  url: string;
  tip: string;
  matchScore: number;
  isRemote?: boolean;
}

function isRapidApiConfigured(): boolean {
  const key = process.env.RAPIDAPI_KEY;
  return Boolean(key && key.trim().length > 10 && !key.includes("your-"));
}

function sanitizeSearchPart(input: string): string {
  return input
    .replace(/[\/\\|]+/g, " ")
    .replace(/[^\w\s.,+-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .trim()
    .replace(/\s+/g, "-");
}

function getRelatedKeywordsForFilter(keyword: string): string[] {
  const lower = keyword.toLowerCase();
  const baseTokens = lower.split(/\s+/).filter((w) => w.length >= 2);
  const extras: string[] = [];

  if (/programmer|coding|coder|developer|dev/.test(lower)) {
    extras.push(
      "software",
      "developer",
      "engineer",
      "frontend",
      "backend",
      "fullstack",
      "web",
      "react",
      "typescript",
      "javascript",
      "python",
      "node"
    );
  }
  if (/data|analyst|analytics/.test(lower)) {
    extras.push("data", "analyst", "analytics", "bi", "sql", "scientist");
  }
  if (/design|ui|ux|desainer/.test(lower)) {
    extras.push("design", "designer", "ui", "ux", "product", "figma");
  }
  if (/marketing|pemasaran|seo|social/.test(lower)) {
    extras.push("marketing", "growth", "content", "seo", "brand", "digital");
  }
  if (/hr|hrd|people|recruit/.test(lower)) {
    extras.push("hr", "people", "talent", "recruiter", "recruitment");
  }
  if (/finance|akuntan|accounting|keuangan/.test(lower)) {
    extras.push("finance", "accounting", "financial", "audit", "tax");
  }
  if (/admin|administrasi|operations|operasional/.test(lower)) {
    extras.push("operations", "admin", "coordinator", "project", "assistant");
  }
  if (/sales|penjualan|business/.test(lower)) {
    extras.push("sales", "business", "account", "bd", "partnership");
  }

  return Array.from(new Set([...baseTokens, ...extras]));
}

function getRelatedKeyword(keyword: string): string | null {
  const lower = keyword.toLowerCase();
  if (/\bprogrammer\b|\bcoder\b|\bcoding\b/.test(lower)) {
    return "Software Developer";
  }
  if (/\bweb\s*dev\b|\bfrontend\b|\bbackend\b|\bfullstack\b/.test(lower)) {
    return "Web Developer";
  }
  if (/\bhrd\b|\bpersonalia\b/.test(lower)) return "Human Resources";
  if (/\bakuntan\b|\bkeuangan\b/.test(lower)) return "Finance Accounting";
  if (/\badmin\b|\badministrasi\b/.test(lower)) return "Administration Staff";
  if (/\bdesainer\b/.test(lower)) return "Graphic Designer";
  if (/\bpemasaran\b/.test(lower)) return "Digital Marketing";
  if (/\bpenjualan\b/.test(lower)) return "Business Development";
  return null;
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
    if (haystack.includes(s.toLowerCase()) || cvLower.includes(s.toLowerCase())) {
      matchedSkills++;
    }
  }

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

  const raw = Math.round(58 + titleRatio * 22 + skillRatio * 18);
  return Math.max(60, Math.min(96, raw));
}

function formatPostedAt(
  postedText?: string | null,
  isoOrTimestamp?: string | number | null
): string {
  if (postedText && postedText.trim()) return postedText.trim();
  if (!isoOrTimestamp) return "Baru-baru ini";
  const parsed =
    typeof isoOrTimestamp === "number"
      ? new Date(isoOrTimestamp * 1000)
      : new Date(isoOrTimestamp);
  if (Number.isNaN(parsed.getTime())) return String(isoOrTimestamp);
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

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

// ============================================================================
// 1. Arbeitnow API (HANYA dipakai di mode "global_remote")
// ============================================================================
interface ArbeitnowJob {
  slug?: string;
  company_name?: string;
  title?: string;
  description?: string;
  remote?: boolean;
  url?: string;
  tags?: string[];
  location?: string;
  created_at?: number;
}

async function fetchArbeitnowJobs(
  cleanKeyword: string,
  cvText: string,
  skills: string[]
): Promise<FoundJobItem[]> {
  try {
    const res = await fetch("https://www.arbeitnow.com/api/job-board-api", {
      method: "GET",
      cache: "no-store",
    });
    if (!res.ok) {
      console.warn(`[Arbeitnow API] HTTP ${res.status}`);
      return [];
    }

    const json = await res.json();
    const list: ArbeitnowJob[] = Array.isArray(json?.data) ? json.data : [];
    const filterTerms = getRelatedKeywordsForFilter(cleanKeyword);

    const scored = list
      .map((item) => {
        const title = item.title || "";
        const desc = stripHtml(item.description || "");
        const tags = Array.isArray(item.tags) ? item.tags.join(" ") : "";
        const haystack = `${title} ${tags} ${desc.slice(0, 600)}`.toLowerCase();

        let relevance = 0;
        const titleLower = title.toLowerCase();
        if (titleLower.includes(cleanKeyword.toLowerCase())) relevance += 10;
        for (const term of filterTerms) {
          if (titleLower.includes(term)) relevance += 4;
          else if (haystack.includes(term)) relevance += 1;
        }
        if (item.remote) relevance += 3;

        return { item, desc, relevance };
      })
      .filter((entry) => entry.relevance >= 4)
      .sort((a, b) => b.relevance - a.relevance)
      .slice(0, 10);

    return scored.map(({ item, desc }, idx) => {
      const title = item.title || cleanKeyword;
      const company = item.company_name || "Global Company";
      const isRemote = Boolean(item.remote);
      return {
        id: item.slug || `arbeitnow-${idx}-${Date.now()}`,
        title,
        company,
        companyLogo: null,
        location: isRemote
          ? `Remote (${item.location || "Global"})`
          : item.location || "Global",
        workMode: isRemote ? "Remote" : "On-site",
        postedAt: formatPostedAt(null, item.created_at),
        salary: "Kompetitif (Global)",
        applyLink: item.url || "https://www.arbeitnow.com",
        publisher: "Arbeitnow",
        description: desc.slice(0, 1200),
        matchScore: estimateMatchScore(title, desc, cvText, skills),
      };
    });
  } catch (err) {
    console.warn("[Arbeitnow API] Gagal mengambil data:", err);
    return [];
  }
}

// ============================================================================
// 2. JSearch API (RapidAPI)
//    - scope "indonesia": WAJIB country=id & filter ketat job_country === "ID"
//    - scope "global_remote": remote_jobs_only=true
// ============================================================================
interface JSearchRawItem {
  job_id?: string;
  job_title?: string;
  employer_name?: string;
  employer_logo?: string | null;
  job_location?: string | null;
  job_city?: string | null;
  job_state?: string | null;
  job_country?: string | null;
  job_is_remote?: boolean;
  job_posted_at?: string | null;
  job_posted_at_datetime_utc?: string | null;
  job_apply_link?: string;
  job_publisher?: string;
  job_description?: string;
  job_salary_string?: string | null;
  job_min_salary?: number | null;
  job_max_salary?: number | null;
  job_salary_currency?: string | null;
}

async function fetchJSearchEndpoint(
  endpointPath: "/search-v2" | "/search",
  fullQuery: string,
  countryCode: string | null,
  remoteOnly: boolean,
  apiKey: string
) {
  const url = new URL(`https://jsearch.p.rapidapi.com${endpointPath}`);
  url.searchParams.set("query", fullQuery);
  url.searchParams.set("num_pages", "1");
  url.searchParams.set("date_posted", "all");
  if (countryCode) {
    url.searchParams.set("country", countryCode);
  }
  if (remoteOnly) {
    url.searchParams.set("remote_jobs_only", "true");
  }
  if (endpointPath === "/search") {
    url.searchParams.set("page", "1");
  }

  return fetch(url.toString(), {
    method: "GET",
    headers: {
      "x-rapidapi-key": apiKey,
      "x-rapidapi-host": "jsearch.p.rapidapi.com",
    },
    cache: "no-store",
  });
}

async function fetchJSearchJobs(
  cleanKeyword: string,
  cleanLocation: string,
  scope: SearchScope,
  cvText: string,
  skills: string[]
): Promise<{ jobs: FoundJobItem[]; note: string | null }> {
  if (!isRapidApiConfigured()) {
    return { jobs: [], note: null };
  }

  const apiKey = process.env.RAPIDAPI_KEY!.trim();
  const isIndonesiaScope = scope === "indonesia";
  const countryCode = isIndonesiaScope ? "id" : "us";
  const combinedQuery = isIndonesiaScope
    ? `${cleanKeyword} in ${cleanLocation || "Indonesia"}`
    : `${cleanKeyword} remote`;

  const extractJobs = (payload: unknown): JSearchRawItem[] => {
    const obj = payload as {
      data?: { jobs?: JSearchRawItem[] } | JSearchRawItem[];
    };
    if (Array.isArray(obj?.data)) return obj.data;
    if (obj?.data && !Array.isArray(obj.data) && Array.isArray(obj.data.jobs)) {
      return obj.data.jobs;
    }
    return [];
  };

  // Strict Indonesia filter: ONLY allow job_country === "ID" when scope === "indonesia"
  const filterByScope = (items: JSearchRawItem[]): JSearchRawItem[] => {
    if (!isIndonesiaScope) return items;
    return items.filter(
      (item) => (item.job_country || "").toUpperCase() === "ID"
    );
  };

  try {
    let apiRes = await fetchJSearchEndpoint(
      "/search-v2",
      combinedQuery,
      countryCode,
      !isIndonesiaScope,
      apiKey
    );

    if (apiRes.status === 404) {
      apiRes = await fetchJSearchEndpoint(
        "/search",
        combinedQuery,
        countryCode,
        !isIndonesiaScope,
        apiKey
      );
    }

    if (!apiRes.ok) {
      const errorText = await apiRes.text();
      console.error(
        `[JSearch API Error] HTTP ${apiRes.status} | query="${combinedQuery}" |`,
        errorText
      );
      return { jobs: [], note: null };
    }

    const json = await apiRes.json();
    let rawItems = filterByScope(extractJobs(json));
    const notes: string[] = [];

    if (
      isIndonesiaScope &&
      rawItems.length === 0 &&
      cleanLocation.toLowerCase() !== "indonesia"
    ) {
      const broadRes = await fetchJSearchEndpoint(
        "/search-v2",
        `${cleanKeyword} in Indonesia`,
        "id",
        false,
        apiKey
      );
      if (broadRes.ok) {
        const broadItems = filterByScope(extractJobs(await broadRes.json()));
        if (broadItems.length > 0) {
          rawItems = broadItems;
          notes.push(
            `Hasil JSearch diperluas dari "${cleanLocation}" ke seluruh Indonesia (hanya lowongan berlokasi di Indonesia).`
          );
        }
      }
    }

    const relatedKeyword = getRelatedKeyword(cleanKeyword);
    if (isIndonesiaScope && rawItems.length < 3 && relatedKeyword) {
      const relRes = await fetchJSearchEndpoint(
        "/search-v2",
        `${relatedKeyword} in Indonesia`,
        "id",
        false,
        apiKey
      );
      if (relRes.ok) {
        const relItems = filterByScope(extractJobs(await relRes.json()));
        const existingIds = new Set(
          rawItems.map((i) => i.job_id || `${i.job_title}-${i.employer_name}`)
        );
        for (const item of relItems) {
          const key = item.job_id || `${item.job_title}-${item.employer_name}`;
          if (!existingIds.has(key)) {
            existingIds.add(key);
            rawItems.push(item);
          }
        }
      }
    }

    const sorted = [...rawItems].sort((a, b) => {
      const aL = (a.job_publisher || "").toLowerCase().includes("linkedin")
        ? 1
        : 0;
      const bL = (b.job_publisher || "").toLowerCase().includes("linkedin")
        ? 1
        : 0;
      return bL - aL;
    });

    const jobs: FoundJobItem[] = sorted.slice(0, 8).map((item, idx) => {
      const title = item.job_title || cleanKeyword;
      const company = item.employer_name || "Perusahaan";
      const desc = item.job_description || "";
      const loc =
        item.job_location ||
        [item.job_city, item.job_state, item.job_country]
          .filter(Boolean)
          .join(", ") ||
        (isIndonesiaScope ? cleanLocation || "Indonesia" : "Remote (Global)");
      const isHybrid = desc.toLowerCase().includes("hybrid");
      const workMode: "Remote" | "Hybrid" | "On-site" = item.job_is_remote
        ? "Remote"
        : isHybrid
          ? "Hybrid"
          : "On-site";

      let salary = "Kompetitif";
      if (item.job_salary_string) {
        salary = item.job_salary_string;
      } else if (item.job_min_salary && item.job_max_salary) {
        const curr = item.job_salary_currency || "IDR";
        salary = `${curr} ${item.job_min_salary.toLocaleString()} - ${item.job_max_salary.toLocaleString()}`;
      }

      const linkedinUrl = `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(`${title} ${company}`)}&location=${encodeURIComponent(loc)}`;

      return {
        id: item.job_id || `jsearch-${idx}-${Date.now()}`,
        title,
        company,
        companyLogo: item.employer_logo || null,
        location: loc,
        workMode,
        postedAt: formatPostedAt(
          item.job_posted_at,
          item.job_posted_at_datetime_utc
        ),
        salary,
        applyLink: item.job_apply_link || linkedinUrl,
        publisher: item.job_publisher || "LinkedIn",
        description: desc.slice(0, 1400),
        matchScore: estimateMatchScore(title, desc, cvText, skills),
      };
    });

    return { jobs, note: notes.length > 0 ? notes.join(" ") : null };
  } catch (err) {
    console.error("[JSearch Fetch Error]:", err);
    return { jobs: [], note: null };
  }
}

// ============================================================================
// 3. Generator 10 Kartu Rekomendasi Portal Indonesia (Gemini 2.5 Flash)
// ============================================================================
function buildPortalUrl(
  portal: "LinkedIn" | "Glints" | "JobStreet" | "Kalibrr",
  keyword: string,
  location: string,
  isRemote = false
): string {
  const kw = sanitizeSearchPart(keyword);
  const loc = sanitizeSearchPart(location) || "Indonesia";

  switch (portal) {
    case "LinkedIn": {
      const params = new URLSearchParams({ keywords: kw, location: loc });
      if (isRemote) params.set("f_WT", "2");
      return `https://www.linkedin.com/jobs/search/?${params.toString()}`;
    }
    case "Glints": {
      const params = new URLSearchParams({
        keyword: kw,
        locationName: loc,
      });
      return `https://glints.com/id/opportunities/jobs/explore?${params.toString()}`;
    }
    case "JobStreet": {
      const kwSlug = toSlug(kw) || "specialist";
      const locSlug = toSlug(loc) || "indonesia";
      return `https://id.jobstreet.com/id/${kwSlug}-jobs/in-${locSlug}`;
    }
    case "Kalibrr": {
      const kwSlug = toSlug(kw) || "specialist";
      return `https://www.kalibrr.com/id-ID/job-board/te/${kwSlug}/co/Indonesia`;
    }
  }
}

async function generateIndonesianPortalCards(
  cleanKeyword: string,
  cleanLocation: string,
  recommendedKeywords: { keyword: string; category?: string; reason?: string }[],
  cvText: string,
  skills: string[]
): Promise<PortalSearchCard[]> {
  const loc = cleanLocation || "Indonesia";
  const related = getRelatedKeyword(cleanKeyword);

  interface AiVariation {
    keyword: string;
    category: string;
    portal: "LinkedIn" | "Glints" | "JobStreet" | "Kalibrr";
    tip: string;
    isRemote?: boolean;
  }

  let variations: AiVariation[] = [];

  if (isGeminiConfigured()) {
    try {
      const model = getGeminiModel(true);
      const prompt = `Anda adalah asisten pencari kerja khusus pasar kerja Indonesia.
Pengguna mencari posisi: "${cleanKeyword}" di kota/lokasi: "${loc}".
Skill utama kandidat: ${skills.slice(0, 6).join(", ") || "Umum"}.
Ringkasan CV: ${cvText ? cvText.slice(0, 1200) : "Belum tersedia"}.

Buatkan TEPAT 10 kartu rekomendasi pencarian langsung yang tersebar merata di 4 portal Indonesia: "LinkedIn", "Glints", "JobStreet", dan "Kalibrr".
Variasikan posisi yang relevan meliputi:
- Posisi Utama (${cleanKeyword})
- Posisi Terkait (misal jika Programmer: Software Developer, Web Developer, Fullstack Developer; jika profesi lain sesuaikan secara natural)
- Level Entry-Level / Junior atau Remote Indonesia

Kembalikan HANYA JSON valid dengan format:
{
  "cards": [
    {
      "portal": "LinkedIn" | "Glints" | "JobStreet" | "Kalibrr",
      "keyword": "kata kunci posisi ringkas 2-4 kata",
      "category": "Posisi Utama" | "Posisi Terkait" | "Entry-Level / Junior" | "Remote Indonesia",
      "tip": "1 kalimat tips filter atau kata kunci singkat dalam Bahasa Indonesia",
      "isRemote": false
    }
  ]
}`;

      const res = await model.generateContent(prompt);
      const parsed = safeParseJson<{ cards?: AiVariation[] }>(
        res.response.text()
      );
      if (Array.isArray(parsed?.cards) && parsed.cards.length >= 8) {
        variations = parsed.cards.slice(0, 10);
      }
    } catch (err) {
      console.warn("[Gemini Portal Cards] Fallback ke 10 variasi standar:", err);
    }
  }

  if (variations.length < 10) {
    const kw2 = related || recommendedKeywords[1]?.keyword || cleanKeyword;
    const kw3 =
      recommendedKeywords[2]?.keyword || `Junior ${cleanKeyword}`;
    const kw4 = skills[0] ? `${cleanKeyword} ${skills[0]}` : cleanKeyword;

    variations = [
      {
        portal: "LinkedIn",
        keyword: cleanKeyword,
        category: "Posisi Utama",
        tip: `Gunakan filter "Past week" di LinkedIn untuk melamar lebih awal di ${loc}.`,
      },
      {
        portal: "Glints",
        keyword: cleanKeyword,
        category: "Posisi Utama",
        tip: `Aktifkan filter "Terbaru" untuk melihat startup Indonesia yang aktif merekrut.`,
      },
      {
        portal: "JobStreet",
        keyword: cleanKeyword,
        category: "Posisi Utama",
        tip: `Periksa kisaran gaji dan deskripsi lengkap perusahaan di area ${loc}.`,
      },
      {
        portal: "Kalibrr",
        keyword: cleanKeyword,
        category: "Posisi Utama",
        tip: `Kalibrr menampilkan perusahaan terkurasi di Indonesia dengan status proses cepat.`,
      },
      {
        portal: "LinkedIn",
        keyword: kw2,
        category: "Posisi Terkait",
        tip: `Banyak perusahaan Indonesia menggunakan istilah "${kw2}" untuk peran serupa.`,
      },
      {
        portal: "Glints",
        keyword: kw2,
        category: "Posisi Terkait",
        tip: `Memperluas peluang di perusahaan teknologi dan korporasi Indonesia.`,
      },
      {
        portal: "JobStreet",
        keyword: kw2,
        category: "Posisi Terkait",
        tip: `Cocok untuk menemukan lowongan dengan tanggung jawab inti yang sama.`,
      },
      {
        portal: "Kalibrr",
        keyword: kw3,
        category: "Entry-Level / Junior",
        tip: `Ideal jika Anda terbuka pada posisi junior atau awal karier.`,
      },
      {
        portal: "LinkedIn",
        keyword: cleanKeyword,
        category: "Remote Indonesia",
        tip: `Filter Remote aktif untuk mencari kerja fleksibel dari seluruh Indonesia.`,
        isRemote: true,
      },
      {
        portal: "Glints",
        keyword: kw4,
        category: "Posisi Terkait",
        tip: `Menonjolkan kombinasi keahlian utama dari profil CV Anda.`,
      },
    ];
  }

  return variations.slice(0, 10).map((v, idx) => {
    const portal: "LinkedIn" | "Glints" | "JobStreet" | "Kalibrr" =
      v.portal === "Glints" ||
      v.portal === "JobStreet" ||
      v.portal === "Kalibrr"
        ? v.portal
        : "LinkedIn";

    const kwClean = sanitizeSearchPart(v.keyword) || cleanKeyword;

    return {
      id: `portal-${idx + 1}`,
      portal,
      keyword: kwClean,
      category: v.category || "Posisi Terkait",
      location: v.isRemote ? `${loc} (Remote)` : loc,
      url: buildPortalUrl(portal, kwClean, loc, v.isRemote),
      tip:
        v.tip ||
        `Buka pencarian "${kwClean}" di ${portal} untuk wilayah ${loc}.`,
      matchScore: estimateMatchScore(kwClean, v.tip || "", cvText, skills),
      isRemote: Boolean(v.isRemote),
    };
  });
}

// ============================================================================
// Main POST Handler
// ============================================================================
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const scope: SearchScope =
      body.scope === "global_remote" ? "global_remote" : "indonesia";
    const rawQuery = String(body.query || "").trim();
    const rawLocation = String(
      body.location || (scope === "indonesia" ? "Indonesia" : "Remote Global")
    ).trim();
    const cvText = String(body.cvText || "");
    const skills: string[] = Array.isArray(body.skills) ? body.skills : [];
    const recommendedKeywords: {
      keyword: string;
      category?: string;
      reason?: string;
    }[] = Array.isArray(body.recommendedKeywords)
      ? body.recommendedKeywords
      : [];

    const cleanKeyword = sanitizeSearchPart(
      rawQuery || recommendedKeywords[0]?.keyword || "Specialist"
    );
    const cleanLocation = sanitizeSearchPart(
      rawLocation || (scope === "indonesia" ? "Indonesia" : "Remote")
    );

    if (scope === "indonesia") {
      // Strictly NO Arbeitnow / foreign jobs in Indonesia mode!
      const [jsearchResult, portalCards] = await Promise.all([
        fetchJSearchJobs(cleanKeyword, cleanLocation, "indonesia", cvText, skills),
        generateIndonesianPortalCards(
          cleanKeyword,
          cleanLocation,
          recommendedKeywords,
          cvText,
          skills
        ),
      ]);

      const infoNote =
        jsearchResult.jobs.length > 0
          ? `Menampilkan ${jsearchResult.jobs.length} lowongan Indonesia (JSearch ID) dan 10 rekomendasi pencarian langsung di portal kerja Indonesia.`
          : `Menampilkan 10 kartu rekomendasi pencarian langsung di LinkedIn, Glints, JobStreet, dan Kalibrr Indonesia untuk "${cleanKeyword}" (${cleanLocation}).`;

      return NextResponse.json({
        scope: "indonesia",
        infoNote: jsearchResult.note
          ? `${jsearchResult.note} ${infoNote}`
          : infoNote,
        jobs: jsearchResult.jobs,
        portalCards,
      });
    }

    // Scope: "global_remote" (Arbeitnow + JSearch Remote)
    const [arbeitnowJobs, jsearchResult] = await Promise.all([
      fetchArbeitnowJobs(cleanKeyword, cvText, skills),
      fetchJSearchJobs(
        cleanKeyword,
        cleanLocation,
        "global_remote",
        cvText,
        skills
      ),
    ]);

    const seen = new Set<string>();
    const combinedJobs: FoundJobItem[] = [];
    for (const job of [...jsearchResult.jobs, ...arbeitnowJobs]) {
      const key = `${job.title.toLowerCase()}::${job.company.toLowerCase()}`;
      if (!seen.has(key)) {
        seen.add(key);
        combinedJobs.push(job);
      }
    }

    return NextResponse.json({
      scope: "global_remote",
      infoNote:
        combinedJobs.length > 0
          ? `Menampilkan ${combinedJobs.length} lowongan Remote Luar Negeri / Global dari Arbeitnow & JSearch.`
          : `Belum ditemukan lowongan remote global untuk "${cleanKeyword}". Coba gunakan istilah bahasa Inggris yang lebih umum.`,
      jobs: combinedJobs,
      portalCards: [],
    });
  } catch (err) {
    console.error("Error in /api/jobs/search:", err);
    return NextResponse.json(
      {
        scope: "indonesia",
        infoNote: "Menampilkan tautan pencarian langsung portal kerja Indonesia.",
        jobs: [],
        portalCards: await generateIndonesianPortalCards(
          "Specialist",
          "Indonesia",
          [],
          "",
          []
        ),
      },
      { status: 200 }
    );
  }
}
