import { NextResponse } from "next/server";
import {
  getGeminiModel,
  isGeminiConfigured,
  safeParseJson,
} from "@/lib/ai/gemini";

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

function detectCountryCode(location: string): string {
  const lower = location.toLowerCase();
  if (
    /indonesia|jakarta|bandung|surabaya|yogyakarta|jogja|bali|denpasar|medan|semarang|tangerang|bekasi|bogor|depok|makassar|palembang|malang|batam|pekanbaru|solo|surakarta|sleman|cikarang|karawang|balikpapan|samarinda/.test(
      lower
    )
  ) {
    return "id";
  }
  if (/singapore|singapura/.test(lower)) return "sg";
  if (/malaysia|kuala lumpur/.test(lower)) return "my";
  if (/australia|sydney|melbourne/.test(lower)) return "au";
  if (/united kingdom|uk|london/.test(lower)) return "gb";
  if (/united states|usa|new york|san francisco/.test(lower)) return "us";
  return "id";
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
    if (haystack.includes(s.toLowerCase())) {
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

  const raw = Math.round(56 + titleRatio * 22 + skillRatio * 19);
  return Math.max(58, Math.min(97, raw));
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
// 1. Sumber Gratis: Arbeitnow Public Job Board API
// ============================================================================
interface ArbeitnowJob {
  slug?: string;
  company_name?: string;
  title?: string;
  description?: string;
  remote?: boolean;
  url?: string;
  tags?: string[];
  job_types?: string[];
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
        if (item.remote) relevance += 2;

        return { item, desc, relevance };
      })
      .filter((entry) => entry.relevance >= 4)
      .sort((a, b) => b.relevance - a.relevance)
      .slice(0, 8);

    return scored.map(({ item, desc }, idx) => {
      const title = item.title || cleanKeyword;
      const company = item.company_name || "Perusahaan Global";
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
        salary: "Kompetitif",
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
// 2. Sumber JSearch (RapidAPI) dengan Country & Auto-Broaden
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
  countryCode: string,
  apiKey: string
) {
  const url = new URL(`https://jsearch.p.rapidapi.com${endpointPath}`);
  url.searchParams.set("query", fullQuery);
  url.searchParams.set("num_pages", "1");
  url.searchParams.set("date_posted", "all");
  url.searchParams.set("country", countryCode);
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
  cvText: string,
  skills: string[]
): Promise<{ jobs: FoundJobItem[]; note: string | null }> {
  if (!isRapidApiConfigured()) {
    return { jobs: [], note: null };
  }

  const apiKey = process.env.RAPIDAPI_KEY!.trim();
  const countryCode = detectCountryCode(cleanLocation);
  const combinedQuery = cleanLocation
    ? `${cleanKeyword} in ${cleanLocation}`
    : cleanKeyword;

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

  try {
    let apiRes = await fetchJSearchEndpoint(
      "/search-v2",
      combinedQuery,
      countryCode,
      apiKey
    );

    if (apiRes.status === 404) {
      apiRes = await fetchJSearchEndpoint(
        "/search",
        combinedQuery,
        countryCode,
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
    let rawItems = extractJobs(json);
    const notes: string[] = [];

    if (
      rawItems.length === 0 &&
      countryCode === "id" &&
      cleanLocation.toLowerCase() !== "indonesia"
    ) {
      const broadRes = await fetchJSearchEndpoint(
        "/search-v2",
        `${cleanKeyword} in Indonesia`,
        "id",
        apiKey
      );
      if (broadRes.ok) {
        const broadItems = extractJobs(await broadRes.json());
        if (broadItems.length > 0) {
          rawItems = broadItems;
          notes.push(
            `Pencarian JSearch diperluas otomatis dari "${cleanLocation}" ke seluruh Indonesia.`
          );
        }
      }
    }

    const relatedKeyword = getRelatedKeyword(cleanKeyword);
    if (rawItems.length < 3 && relatedKeyword) {
      const targetLoc =
        countryCode === "id" ? "Indonesia" : cleanLocation || "Indonesia";
      const relRes = await fetchJSearchEndpoint(
        "/search-v2",
        `${relatedKeyword} in ${targetLoc}`,
        countryCode,
        apiKey
      );
      if (relRes.ok) {
        const relItems = extractJobs(await relRes.json());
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
        if (relItems.length > 0) {
          notes.push(`Menyertakan hasil terkait "${relatedKeyword}".`);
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
        cleanLocation;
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
        const curr = item.job_salary_currency || "USD";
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
// 3. Generator 8-12 Kartu Portal Indonesia (LinkedIn, Glints, JobStreet, Kalibrr)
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
      return `https://id.jobstreet.com/${kwSlug}-jobs/in-${locSlug}`;
    }
    case "Kalibrr": {
      const kwSlug = toSlug(kw) || "specialist";
      return `https://www.kalibrr.com/job-board/te/${kwSlug}`;
    }
  }
}

async function generateIndonesianPortalCards(
  cleanKeyword: string,
  cleanLocation: string,
  recommendedKeywords: { keyword: string; category?: string; reason?: string }[],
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
      const prompt = `Anda adalah asisten pencari kerja di Indonesia.
Pengguna mencari posisi: "${cleanKeyword}" di lokasi: "${loc}".
Skill kandidat: ${skills.slice(0, 6).join(", ") || "Umum"}.

Buatkan 10 variasi kartu pencarian lowongan yang terstruktur untuk 4 portal kerja populer di Indonesia: "LinkedIn", "Glints", "JobStreet", dan "Kalibrr" (distribusikan merata ke keempat portal tersebut).
Variasikan kata kunci posisi agar relevan dengan pasar kerja Indonesia (misalnya jika mencari "Programmer", sertakan variasi "Software Developer", "Web Developer", "Fullstack Developer", "Junior Programmer", "Remote Developer", dll.; jika profesi lain, sesuaikan dengan profesi tersebut).

Kembalikan HANYA JSON valid dengan format:
{
  "cards": [
    {
      "portal": "LinkedIn" | "Glints" | "JobStreet" | "Kalibrr",
      "keyword": "kata kunci pencarian singkat 2-4 kata",
      "category": "label singkat misal Peran Utama / Alternatif / Remote / Entry-Level",
      "tip": "1 kalimat singkat dalam Bahasa Indonesia mengenai kecocokan pencarian ini",
      "isRemote": false
    }
  ]
}`;

      const res = await model.generateContent(prompt);
      const parsed = safeParseJson<{ cards?: AiVariation[] }>(
        res.response.text()
      );
      if (Array.isArray(parsed?.cards) && parsed.cards.length >= 6) {
        variations = parsed.cards.slice(0, 12);
      }
    } catch (err) {
      console.warn("[Gemini Portal Cards] Fallback ke variasi standar:", err);
    }
  }

  if (variations.length === 0) {
    const kwList = Array.from(
      new Set(
        [
          cleanKeyword,
          related,
          ...recommendedKeywords.map((r) => r.keyword),
          skills[0] ? `${cleanKeyword} ${skills[0]}` : null,
        ].filter((v): v is string => Boolean(v && v.trim()))
      )
    );

    const kw1 = kwList[0] || cleanKeyword;
    const kw2 = kwList[1] || cleanKeyword;
    const kw3 = kwList[2] || kw1;

    variations = [
      {
        portal: "LinkedIn",
        keyword: kw1,
        category: "Pencarian Utama",
        tip: `Lowongan terbaru "${kw1}" di ${loc} pada LinkedIn Jobs.`,
      },
      {
        portal: "Glints",
        keyword: kw1,
        category: "Startup & Tech ID",
        tip: `Eksplorasi peluang "${kw1}" di ${loc} melalui Glints Indonesia.`,
      },
      {
        portal: "JobStreet",
        keyword: kw1,
        category: "Korporasi & Swasta",
        tip: `Daftar lowongan "${kw1}" di ${loc} pada JobStreet Indonesia.`,
      },
      {
        portal: "Kalibrr",
        keyword: kw1,
        category: "Perusahaan Terkurasi",
        tip: `Temukan lowongan "${kw1}" aktif di Kalibrr Indonesia.`,
      },
      {
        portal: "LinkedIn",
        keyword: kw2,
        category: "Variasi Posisi Terkait",
        tip: `Memperluas pencarian ke posisi "${kw2}" di ${loc}.`,
      },
      {
        portal: "Glints",
        keyword: kw2,
        category: "Variasi Posisi Terkait",
        tip: `Alternatif peran "${kw2}" di perusahaan berkembang.`,
      },
      {
        portal: "JobStreet",
        keyword: kw2,
        category: "Variasi Posisi Terkait",
        tip: `Peluang "${kw2}" di ${loc} pada JobStreet.`,
      },
      {
        portal: "LinkedIn",
        keyword: kw1,
        category: "Filter Remote",
        tip: `Khusus lowongan "${kw1}" yang mendukung kerja Remote.`,
        isRemote: true,
      },
      {
        portal: "Kalibrr",
        keyword: kw3,
        category: "Rekomendasi CV",
        tip: `Selaras dengan kata kunci tambahan "${kw3}" dari CV Anda.`,
      },
    ];
  }

  return variations.map((v, idx) => {
    const portal: "LinkedIn" | "Glints" | "JobStreet" | "Kalibrr" =
      v.portal === "Glints" ||
      v.portal === "JobStreet" ||
      v.portal === "Kalibrr"
        ? v.portal
        : "LinkedIn";

    return {
      id: `portal-${idx + 1}`,
      portal,
      keyword: sanitizeSearchPart(v.keyword) || cleanKeyword,
      category: v.category || "Rekomendasi AI",
      location: v.isRemote ? `${loc} (Remote)` : loc,
      url: buildPortalUrl(portal, v.keyword || cleanKeyword, loc, v.isRemote),
      tip:
        v.tip ||
        `Buka pencarian "${v.keyword}" di ${portal} untuk wilayah ${loc}.`,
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
    const rawQuery = String(body.query || "").trim();
    const rawLocation = String(body.location || "Indonesia").trim();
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
    const cleanLocation = sanitizeSearchPart(rawLocation || "Indonesia");

    // Run all 3 sources in parallel: Arbeitnow (free), JSearch (if key exists), Gemini Indonesian Portal Cards
    const [arbeitnowJobs, jsearchResult, portalCards] = await Promise.all([
      fetchArbeitnowJobs(cleanKeyword, cvText, skills),
      fetchJSearchJobs(cleanKeyword, cleanLocation, cvText, skills),
      generateIndonesianPortalCards(
        cleanKeyword,
        cleanLocation,
        recommendedKeywords,
        skills
      ),
    ]);

    // Merge & deduplicate live API jobs (prioritize JSearch local matches, then Arbeitnow remote/global)
    const seen = new Set<string>();
    const combinedJobs: FoundJobItem[] = [];
    for (const job of [...jsearchResult.jobs, ...arbeitnowJobs]) {
      const key = `${job.title.toLowerCase()}::${job.company.toLowerCase()}`;
      if (!seen.has(key)) {
        seen.add(key);
        combinedJobs.push(job);
      }
    }

    const notes: string[] = [];
    if (jsearchResult.note) notes.push(jsearchResult.note);
    if (arbeitnowJobs.length > 0) {
      notes.push(
        `Menampilkan ${combinedJobs.length} lowongan live (Arbeitnow Global/Remote${jsearchResult.jobs.length > 0 ? " & JSearch" : ""}) serta ${portalCards.length} tautan langsung Portal Kerja Indonesia.`
      );
    } else if (combinedJobs.length === 0) {
      notes.push(
        `Belum ditemukan lowongan API langsung untuk "${cleanKeyword}" di "${cleanLocation}". Gunakan ${portalCards.length} kartu Pencarian Langsung Portal Kerja Indonesia di bawah.`
      );
    }

    return NextResponse.json({
      mode: combinedJobs.length > 0 ? "live" : "portals_only",
      infoNote: notes.join(" "),
      jobs: combinedJobs,
      portalCards,
    });
  } catch (err) {
    console.error("Error in /api/jobs/search:", err);
    return NextResponse.json(
      {
        mode: "portals_only",
        infoNote:
          "Menampilkan tautan pencarian langsung ke portal kerja Indonesia.",
        jobs: [],
        portalCards: await generateIndonesianPortalCards(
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
