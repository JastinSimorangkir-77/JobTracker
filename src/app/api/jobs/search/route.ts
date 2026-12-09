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

function sanitizeSearchPart(input: string): string {
  return input
    .replace(/[\/\\|]+/g, " ")
    .replace(/[^\w\s.,+-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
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

function getRelatedKeyword(keyword: string): string | null {
  const lower = keyword.toLowerCase();
  if (/\bprogrammer\b|\bcoder\b|\bcoding\b/.test(lower)) {
    return "Software Developer";
  }
  if (/\bweb\s*dev\b|\bfrontend\b|\bbackend\b|\bfullstack\b/.test(lower)) {
    return "Web Developer";
  }
  if (/\bhrd\b|\bpersonalia\b/.test(lower)) {
    return "Human Resources";
  }
  if (/\bakuntan\b|\bkeuangan\b/.test(lower)) {
    return "Finance Accounting";
  }
  if (/\badmin\b|\badministrasi\b/.test(lower)) {
    return "Administration Staff";
  }
  if (/\bdesainer\b/.test(lower)) {
    return "Graphic Designer";
  }
  if (/\bpemasaran\b/.test(lower)) {
    return "Digital Marketing";
  }
  if (/\bpenjualan\b/.test(lower)) {
    return "Business Development";
  }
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

  const raw = Math.round(54 + titleRatio * 24 + skillRatio * 20);
  return Math.max(55, Math.min(97, raw));
}

function formatPostedAt(
  postedText?: string | null,
  isoOrText?: string | null
): string {
  if (postedText && postedText.trim()) return postedText.trim();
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
  const baseQuery =
    primaryQuery.trim() || recommendedKeywords[0]?.keyword || "Specialist";

  const seen = new Set<string>();
  const items: SmartLinkedInSearch[] = [];

  const pushSearch = (
    keyword: string,
    category: string,
    tip: string,
    isRemote = false
  ) => {
    const cleanKw = sanitizeSearchPart(keyword);
    if (!cleanKw || seen.has(`${cleanKw.toLowerCase()}-${isRemote}`)) return;
    seen.add(`${cleanKw.toLowerCase()}-${isRemote}`);

    const params = new URLSearchParams({
      keywords: cleanKw,
      location: loc,
    });
    if (isRemote) {
      params.set("f_WT", "2");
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
      rec.reason ||
        "Kata kunci posisi yang direkomendasikan Gemini AI berdasarkan CV Anda."
    );
  }

  pushSearch(
    baseQuery,
    "Filter Remote LinkedIn",
    "Menampilkan lowongan jarak jauh (Remote) yang relevan dengan posisi target.",
    true
  );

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
    const combinedQuery = cleanLocation
      ? `${cleanKeyword} in ${cleanLocation}`
      : cleanKeyword;

    if (!isRapidApiConfigured()) {
      console.warn(
        "[JSearch API] RAPIDAPI_KEY belum tersedia di .env.local — menggunakan Pencarian Pintar LinkedIn."
      );
      return NextResponse.json({
        mode: "fallback",
        fallbackReason:
          "Mode Pencarian Pintar LinkedIn aktif (RAPIDAPI_KEY belum dipasang di .env.local). Gunakan tautan terkurasi AI di bawah untuk langsung membuka hasil LinkedIn.",
        jobs: [],
        smartSearches: buildSmartLinkedInSearches(
          cleanKeyword,
          cleanLocation,
          recommendedKeywords,
          skills
        ),
      });
    }

    const apiKey = process.env.RAPIDAPI_KEY!.trim();
    const countryCode = detectCountryCode(cleanLocation);

    try {
      // Primary: JSearch /search-v2 endpoint (RapidAPI current endpoint)
      let apiRes = await fetchJSearchEndpoint(
        "/search-v2",
        combinedQuery,
        countryCode,
        apiKey
      );

      // Secondary check if a RapidAPI plan only exposes /search
      if (apiRes.status === 404) {
        const errBody404 = await apiRes.text();
        console.warn(
          `[JSearch API] /search-v2 returned 404 (${errBody404}), mencoba /search...`
        );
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
          `[JSearch API Error] HTTP ${apiRes.status} (${apiRes.statusText}) | query="${combinedQuery}" | country="${countryCode}" | body:`,
          errorText
        );

        const reason =
          apiRes.status === 429
            ? "Kuota JSearch API sedang mencapai batas (429). Dialihkan otomatis ke Pencarian Pintar LinkedIn."
            : apiRes.status === 401 || apiRes.status === 403
              ? `Akses JSearch API ditolak (HTTP ${apiRes.status}). Periksa RAPIDAPI_KEY atau status langganan JSearch di RapidAPI.`
              : `Layanan JSearch API mengembalikan status ${apiRes.status}. Dialihkan otomatis ke Pencarian Pintar LinkedIn.`;

        return NextResponse.json({
          mode: "fallback",
          fallbackReason: reason,
          jobs: [],
          smartSearches: buildSmartLinkedInSearches(
            cleanKeyword,
            cleanLocation,
            recommendedKeywords,
            skills
          ),
        });
      }

      const extractJobs = (payload: unknown): JSearchRawItem[] => {
        const obj = payload as { data?: { jobs?: JSearchRawItem[] } | JSearchRawItem[] };
        if (Array.isArray(obj?.data)) return obj.data;
        if (obj?.data && !Array.isArray(obj.data) && Array.isArray(obj.data.jobs)) {
          return obj.data.jobs;
        }
        return [];
      };

      const json = await apiRes.json();
      let rawItems: JSearchRawItem[] = extractJobs(json);
      const broadenNotes: string[] = [];

      // Auto-broaden 1: If city-specific search in Indonesia yields 0 results, retry across "Indonesia"
      if (
        rawItems.length === 0 &&
        countryCode === "id" &&
        cleanLocation.toLowerCase() !== "indonesia"
      ) {
        const broadQuery = `${cleanKeyword} in Indonesia`;
        console.info(
          `[JSearch API] 0 hasil di "${cleanLocation}", memperluas pencarian ke "${broadQuery}"...`
        );
        const broadRes = await fetchJSearchEndpoint(
          "/search-v2",
          broadQuery,
          "id",
          apiKey
        );
        if (broadRes.ok) {
          const broadJson = await broadRes.json();
          const broadItems = extractJobs(broadJson);
          if (broadItems.length > 0) {
            rawItems = broadItems;
            broadenNotes.push(
              `Belum ada hasil eksak di "${cleanLocation}", sehingga pencarian diperluas otomatis ke seluruh Indonesia.`
            );
          }
        }
      }

      // Auto-broaden 2: If still < 3 results, also include related/synonym role keywords (e.g. Programmer -> Software Developer)
      const relatedKeyword = getRelatedKeyword(cleanKeyword);
      if (rawItems.length < 3 && relatedKeyword) {
        const targetLoc =
          countryCode === "id" ? "Indonesia" : cleanLocation || "Indonesia";
        const relatedQuery = `${relatedKeyword} in ${targetLoc}`;
        console.info(
          `[JSearch API] Hasil terbatas (${rawItems.length}), menambahkan pencarian terkait "${relatedQuery}"...`
        );
        const relRes = await fetchJSearchEndpoint(
          "/search-v2",
          relatedQuery,
          countryCode,
          apiKey
        );
        if (relRes.ok) {
          const relJson = await relRes.json();
          const relItems = extractJobs(relJson);
          if (relItems.length > 0) {
            const existingIds = new Set(
              rawItems.map((i) => i.job_id || `${i.job_title}-${i.employer_name}`)
            );
            for (const item of relItems) {
              const key =
                item.job_id || `${item.job_title}-${item.employer_name}`;
              if (!existingIds.has(key)) {
                existingIds.add(key);
                rawItems.push(item);
              }
            }
            broadenNotes.push(
              `Menampilkan juga lowongan terkait "${relatedKeyword}" di ${targetLoc} agar pilihan Anda lebih lengkap.`
            );
          }
        }
      }

      // Distinct state: API succeeded (200 OK) but returned 0 results even after broadening
      if (rawItems.length === 0) {
        console.info(
          `[JSearch API] 200 OK namun 0 lowongan ditemukan untuk query="${combinedQuery}" (country="${countryCode}").`
        );
        return NextResponse.json({
          mode: "empty",
          emptyMessage: `Belum ada lowongan yang cocok untuk kata kunci "${cleanKeyword}" di "${cleanLocation}" maupun di seluruh Indonesia. Coba gunakan kata kunci yang lebih umum atau buka Pencarian Pintar LinkedIn di bawah.`,
          jobs: [],
          smartSearches: buildSmartLinkedInSearches(
            cleanKeyword,
            cleanLocation,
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

        const linkedinSearchUrl = `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(`${title} ${company}`)}&location=${encodeURIComponent(loc)}`;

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
          applyLink: item.job_apply_link || linkedinSearchUrl,
          publisher: item.job_publisher || "LinkedIn",
          description: desc.slice(0, 1600),
          matchScore: estimateMatchScore(title, desc, cvText, skills),
        };
      });

      return NextResponse.json({
        mode: "live",
        broadenedNote:
          broadenNotes.length > 0 ? broadenNotes.join(" ") : null,
        jobs,
        smartSearches: buildSmartLinkedInSearches(
          cleanKeyword,
          cleanLocation,
          recommendedKeywords,
          skills
        ),
      });
    } catch (fetchErr) {
      console.error(
        "[JSearch API Network/Fetch Error]:",
        fetchErr instanceof Error ? fetchErr.message : fetchErr
      );
      return NextResponse.json({
        mode: "fallback",
        fallbackReason:
          "Gagal menghubungi server JSearch RapidAPI. Dialihkan otomatis ke Pencarian Pintar LinkedIn.",
        jobs: [],
        smartSearches: buildSmartLinkedInSearches(
          cleanKeyword,
          cleanLocation,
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
          "Terjadi kendala saat memproses permintaan pencarian. Gunakan Pencarian Pintar LinkedIn berikut.",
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
