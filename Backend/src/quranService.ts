import { fallbackSurahDetails, fallbackSurahs } from "./data/fallbackSurahs.js";
import type {
  Ayah,
  PageResponse,
  SearchMatchType,
  SearchMode,
  SearchResponse,
  SurahDetailResponse,
  SurahListResponse,
  SurahSummary
} from "./types.js";

const apiBase = process.env.QURAN_API_BASE || "https://api.alquran.cloud/v1";
const quranMazidGraphqlBase = process.env.QURAN_MAZID_GRAPHQL_BASE || "https://quranmazid.com/api/v1/graphql";

interface QuranApiEdition {
  englishName?: string;
}

interface QuranApiSurahMeta {
  number: number;
  name: string;
  englishName?: string;
  englishNameTranslation?: string;
  revelationType: string;
  numberOfAyahs: number;
}

interface QuranApiAyah {
  number: number;
  numberInSurah: number;
  juz: number;
  page: number;
  text: string;
}

interface QuranApiPageAyah extends QuranApiAyah {
  surah: QuranApiSurahMeta;
}

interface QuranApiSurah extends QuranApiSurahMeta {
  edition: QuranApiEdition;
  ayahs: QuranApiAyah[];
}

interface QuranApiPage {
  number: number;
  edition: QuranApiEdition;
  ayahs: QuranApiPageAyah[];
}

interface QuranApiFullQuran {
  edition: QuranApiEdition;
  surahs: QuranApiSurah[];
}

interface QuranApiResponse<T> {
  data: T;
}

interface SearchOptions {
  matchType?: SearchMatchType;
  translationEdition?: string;
  tafsirEdition?: string;
}

interface QuranMazidWord {
  wordId: number;
  uthmani?: string;
  arabic_text?: string;
}

interface QuranMazidTranslation {
  id: string;
  name: string;
  translation: string;
  languageId: string;
}

interface QuranMazidTafsir {
  id: number;
  name: string;
  content: string;
  languageId: string;
  language: string;
}

interface QuranMazidTranslationResult {
  ayahId: number;
  surahId: number;
  page: number;
  translations: QuranMazidTranslation[];
  wbws: QuranMazidWord[];
}

interface QuranMazidArabicResult {
  ayahId: number;
  surahId: number;
  uthmani: string;
  page: number;
}

interface QuranMazidTafsirResult {
  ayahId: number;
  surahId: number;
  page: number;
  tafsir?: QuranMazidTafsir;
  wbws: QuranMazidWord[];
}

interface QuranMazidSearchData {
  search: {
    pageLimit: number;
    totalCount: number;
    translations: QuranMazidTranslationResult[];
    arabic: QuranMazidArabicResult[];
    tafsirs: QuranMazidTafsirResult[];
  };
}

interface QuranMazidGraphqlResponse<T> {
  data?: T;
  errors?: Array<{ message?: string }>;
}

const quranEditionCache = new Map<string, Promise<QuranApiFullQuran>>();

const quranMazidTranslationIds: Record<string, string> = {
  "sq.ahmeti": "1",
  "am.sadiq": "2",
  "az.musayev": "4",
  "bn.bengali": "7",
  "en.itani": "17",
  "en.pickthall": "22",
  "en.sahih": "23",
  "en.yusufali": "25"
};

const quranMazidTafsirIds: Record<string, string> = {
  "ar.baghawi": "1",
  "ar.muyassar": "4",
  "ar.qurtubi": "5",
  "ar.waseet": "9",
  "en.ibnkathir": "15"
};

const quranMazidSearchQuery = `
  query Search(
    $q: String!
    $type: SearchType!
    $searchIn: SearchIn!
    $tafsir: String
    $languageId: WbwLanguageEnum!
    $script: ScriptType
    $limit: Int
    $page: Int
    $translations: [String]
  ) {
    search(
      q: $q
      type: $type
      search_in: $searchIn
      tafsir: $tafsir
      limit: $limit
      page: $page
      translations: $translations
    ) {
      pageLimit
      totalCount
      translations {
        ayahId
        surahId
        page
        translations {
          id
          name
          translation
          languageId
        }
        wbws(languageId: $languageId, script: $script) {
          wordId
          uthmani
          arabic_text
        }
      }
      arabic {
        ayahId
        surahId
        uthmani
        page
      }
      tafsirs {
        ayahId
        surahId
        page
        tafsir {
          id
          name
          content
          languageId
          language
        }
        wbws(languageId: $languageId, script: $script) {
          wordId
          uthmani
          arabic_text
        }
      }
    }
  }
`;

async function requestJson<T>(path: string): Promise<QuranApiResponse<T>> {
  const response = await fetch(`${apiBase}${path}`, {
    headers: {
      Accept: "application/json"
    }
  });

  if (!response.ok) {
    throw new Error(`Quran API request failed with ${response.status}`);
  }

  return response.json() as Promise<QuranApiResponse<T>>;
}

async function requestQuranMazidGraphql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const response = await fetch(quranMazidGraphqlBase, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "User-Agent": "QuranWeb/1.0"
    },
    body: JSON.stringify({
      query,
      variables
    })
  });

  if (!response.ok) {
    throw new Error(`QuranMazid GraphQL request failed with ${response.status}`);
  }

  const payload = (await response.json()) as QuranMazidGraphqlResponse<T>;

  if (payload.errors?.length) {
    throw new Error(payload.errors.map((error) => error.message || "GraphQL error").join("; "));
  }

  if (!payload.data) {
    throw new Error("QuranMazid GraphQL response did not include data.");
  }

  return payload.data;
}

async function getQuranEdition(identifier: string): Promise<QuranApiFullQuran> {
  const cachedEdition = quranEditionCache.get(identifier);

  if (cachedEdition) {
    return cachedEdition;
  }

  const editionPromise = requestJson<QuranApiFullQuran>(`/quran/${identifier}`)
    .then((payload) => payload.data)
    .catch((error) => {
      quranEditionCache.delete(identifier);
      throw error;
    });

  quranEditionCache.set(identifier, editionPromise);
  return editionPromise;
}

function normalizeSurah(surah: QuranApiSurahMeta): SurahSummary {
  return {
    number: surah.number,
    name: surah.englishName || surah.name,
    arabicName: surah.name,
    englishNameTranslation: surah.englishNameTranslation || surah.englishName || surah.name,
    revelationType: surah.revelationType,
    revelationPlace: surah.revelationType === "Medinan" ? "Madinah" : "Makkah",
    numberOfAyahs: surah.numberOfAyahs
  };
}

function audioUrlForAyah(globalAyahNumber: number): string {
  return `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${globalAyahNumber}.mp3`;
}

function stripHtml(value: string): string {
  return value
    .replace(/<mark>/gi, "")
    .replace(/<\/mark>/gi, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function quranMazidWordsToArabicText(words: QuranMazidWord[]): string {
  return [...words]
    .sort((firstWord, secondWord) => firstWord.wordId - secondWord.wordId)
    .map((word) => word.uthmani || word.arabic_text || "")
    .filter(Boolean)
    .join(" ");
}

function normalizePageAyah(ayah: QuranApiPageAyah, translationAyah?: QuranApiAyah): Ayah {
  return {
    number: ayah.number,
    surahNumber: ayah.surah.number,
    surahName: ayah.surah.englishName || ayah.surah.name,
    arabicSurahName: ayah.surah.name,
    numberInSurah: ayah.numberInSurah,
    juz: ayah.juz,
    page: ayah.page,
    arabicText: ayah.text,
    translation: translationAyah?.text || "",
    audioUrl: audioUrlForAyah(ayah.number)
  };
}

function normalizeSearchText(text: string, mode: SearchMode): string {
  const withoutByteOrderMark = text.replace(/\uFEFF/g, "");

  if (mode === "translation") {
    return withoutByteOrderMark
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  return withoutByteOrderMark
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/\u0640/g, "")
    .replace(/[إأٱآا]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase();
}

function hasArabicText(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchesSearchText(text: string, query: string, mode: SearchMode, matchType: SearchMatchType): boolean {
  const normalizedText = normalizeSearchText(text, mode);
  const normalizedQuery = normalizeSearchText(query, mode);

  if (!normalizedQuery) {
    return false;
  }

  if (matchType === "partial") {
    return normalizedText.includes(normalizedQuery);
  }

  const exactMatchPattern = new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegExp(normalizedQuery)}($|[^\\p{L}\\p{N}])`, "u");
  return exactMatchPattern.test(normalizedText);
}

function fallbackSearch(query: string, mode: SearchMode, limit: number, matchType: SearchMatchType): SearchResponse {
  const normalizedQuery = normalizeSearchText(query, mode);
  const results: Ayah[] = [];
  let count = 0;

  for (const surah of Object.values(fallbackSurahDetails)) {
    for (const ayah of surah.ayahs) {
      const searchableText = mode === "arabic" ? ayah.arabicText : ayah.translation;

      if (!matchesSearchText(searchableText, normalizedQuery, mode, matchType)) {
        continue;
      }

      count += 1;

      if (results.length >= limit) {
        continue;
      }

      results.push({
        ...ayah,
        surahNumber: surah.number,
        surahName: surah.name,
        arabicSurahName: surah.arabicName,
        matchText: searchableText,
        matchSource: mode
      });
    }
  }

  return {
    source: "fallback",
    data: {
      query,
      mode,
      matchType,
      count,
      limit,
      results
    }
  };
}

async function searchQuranMazid(
  query: string,
  mode: SearchMode,
  limit: number,
  matchType: SearchMatchType,
  translationEdition: string,
  tafsirEdition: string
): Promise<SearchResponse> {
  const translationId = quranMazidTranslationIds[translationEdition] || quranMazidTranslationIds["en.sahih"];
  const tafsirId = quranMazidTafsirIds[tafsirEdition] || quranMazidTafsirIds["ar.muyassar"];
  const payload = await requestQuranMazidGraphql<QuranMazidSearchData>(quranMazidSearchQuery, {
    q: query,
    type: matchType,
    searchIn: mode,
    tafsir: mode === "tafsir" ? tafsirId : null,
    languageId: "bn",
    script: "uthmani",
    limit,
    page: 1,
    translations: mode === "translation" || mode === "arabic" ? [translationId] : []
  });
  const search = payload.search;
  const [arabicQuran, translationQuran] = await Promise.all([
    getQuranEdition("quran-uthmani"),
    mode === "arabic" ? getQuranEdition(translationEdition) : Promise.resolve<QuranApiFullQuran | null>(null)
  ]);
  const surahByNumber = new Map<number, QuranApiSurah>();
  const ayahByVerseKey = new Map<string, QuranApiAyah>();
  const translationByNumber = new Map<number, QuranApiAyah>();

  for (const surah of arabicQuran.surahs) {
    surahByNumber.set(surah.number, surah);

    for (const ayah of surah.ayahs) {
      ayahByVerseKey.set(`${surah.number}:${ayah.numberInSurah}`, ayah);
    }
  }

  for (const surah of translationQuran?.surahs || []) {
    for (const ayah of surah.ayahs) {
      translationByNumber.set(ayah.number, ayah);
    }
  }

  function buildBaseAyah(surahId: number, ayahId: number, page: number, arabicText?: string): Ayah {
    const surah = surahByNumber.get(surahId);
    const fallbackSurah = fallbackSurahs.find((item) => item.number === surahId);
    const ayah = ayahByVerseKey.get(`${surahId}:${ayahId}`);
    const globalAyahNumber = ayah?.number || 0;

    return {
      number: globalAyahNumber,
      numberInSurah: ayahId,
      juz: ayah?.juz,
      page: page || ayah?.page,
      arabicText: arabicText || ayah?.text || "",
      translation: "",
      audioUrl: audioUrlForAyah(globalAyahNumber),
      surahNumber: surahId,
      surahName: surah?.englishName || fallbackSurah?.name || `Surah ${surahId}`,
      arabicSurahName: surah?.name || ""
    };
  }

  const results =
    mode === "translation"
      ? search.translations.map((result): Ayah => {
          const translation = result.translations[0];
          const arabicText = quranMazidWordsToArabicText(result.wbws);

          return {
            ...buildBaseAyah(result.surahId, result.ayahId, result.page, arabicText),
            translation: translation?.translation || "",
            matchText: translation?.translation || "",
            matchSource: mode
          };
        })
      : mode === "tafsir"
        ? search.tafsirs.map((result): Ayah => {
            const tafsirText = stripHtml(result.tafsir?.content || "");
            const arabicText = quranMazidWordsToArabicText(result.wbws);

            return {
              ...buildBaseAyah(result.surahId, result.ayahId, result.page, arabicText),
              translation: tafsirText,
              matchText: tafsirText,
              matchSource: mode
            };
          })
        : search.arabic.map((result): Ayah => {
            const baseAyah = buildBaseAyah(result.surahId, result.ayahId, result.page, result.uthmani);
            const translation = translationByNumber.get(baseAyah.number);

            return {
              ...baseAyah,
              translation: translation?.text || "",
              matchText: result.uthmani,
              matchSource: mode
            };
          });
  const translator =
    mode === "translation"
      ? search.translations[0]?.translations[0]?.name || "Saheeh International"
      : mode === "tafsir"
        ? search.tafsirs[0]?.tafsir?.name || "Tafsir"
        : translationQuran?.edition.englishName || "Saheeh International";

  return {
    source: "quranmazid.com",
    data: {
      query,
      mode,
      matchType,
      count: search.totalCount,
      limit,
      translationEdition,
      tafsirEdition,
      translator,
      results
    }
  };
}

export async function getSurahs(): Promise<SurahListResponse> {
  try {
    const payload = await requestJson<QuranApiSurahMeta[]>("/surah");
    return {
      source: "alquran.cloud",
      data: payload.data.map(normalizeSurah)
    };
  } catch (error) {
    return {
      source: "fallback",
      data: fallbackSurahs.map((surah) => ({
        number: surah.number,
        name: surah.name,
        arabicName: surah.name,
        englishNameTranslation: surah.englishName,
        revelationType: surah.revelationType,
        numberOfAyahs: surah.numberOfAyahs
      }))
    };
  }
}

export async function getSurah(number: number): Promise<SurahDetailResponse> {
  try {
    const payload = await requestJson<[QuranApiSurah, QuranApiSurah]>(`/surah/${number}/editions/quran-uthmani,en.sahih`);
    const arabicSurah = payload.data[0];
    const translationSurah = payload.data[1];

    return {
      source: "alquran.cloud",
      data: {
        ...normalizeSurah(arabicSurah),
        translator: translationSurah.edition.englishName || "Saheeh International",
        ayahs: arabicSurah.ayahs.map((ayah, index): Ayah => ({
          number: ayah.number,
          numberInSurah: ayah.numberInSurah,
          juz: ayah.juz,
          page: ayah.page,
          arabicText: ayah.text,
          translation: translationSurah.ayahs[index]?.text || "",
          audioUrl: audioUrlForAyah(ayah.number)
        }))
      }
    };
  } catch (error) {
    const fallback = fallbackSurahDetails[number] || fallbackSurahDetails[1];

    return {
      source: "fallback",
      data: fallback
    };
  }
}

export async function getPage(page: number): Promise<PageResponse> {
  try {
    const [arabicPayload, translationPayload] = await Promise.all([
      requestJson<QuranApiPage>(`/page/${page}/quran-uthmani`),
      requestJson<QuranApiPage>(`/page/${page}/en.sahih`)
    ]);
    const arabicPage = arabicPayload.data;
    const translationPage = translationPayload.data;
    const translationByNumber = new Map<number, QuranApiAyah>(
      translationPage.ayahs.map((ayah) => [ayah.number, ayah])
    );

    return {
      source: "alquran.cloud",
      data: {
        page: arabicPage.number,
        translator: translationPage.edition.englishName || "Saheeh International",
        ayahs: arabicPage.ayahs.map((ayah, index) =>
          normalizePageAyah(ayah, translationByNumber.get(ayah.number) || translationPage.ayahs[index])
        )
      }
    };
  } catch (error) {
    const fallback = fallbackSurahDetails[1];

    return {
      source: "fallback",
      data: {
        page,
        translator: fallback.translator || "Saheeh International",
        ayahs: fallback.ayahs.map((ayah) => ({
          ...ayah,
          page,
          surahNumber: fallback.number,
          surahName: fallback.name,
          arabicSurahName: fallback.arabicName
        }))
      }
    };
  }
}

export async function searchQuran(
  query: string,
  mode: SearchMode,
  limit = 200,
  options: SearchOptions = {}
): Promise<SearchResponse> {
  const normalizedLimit = Math.min(Math.max(limit, 1), 500);
  const normalizedQuery = normalizeSearchText(query, mode);
  const matchType = options.matchType || "partial";
  const translationEdition = options.translationEdition || "en.sahih";
  const tafsirEdition = options.tafsirEdition || "ar.muyassar";

  if (!normalizedQuery) {
    return {
      source: "alquran.cloud",
      data: {
        query,
        mode,
        matchType,
        count: 0,
        limit: normalizedLimit,
        translationEdition,
        tafsirEdition,
        results: []
      }
    };
  }

  try {
    return await searchQuranMazid(query, mode, normalizedLimit, matchType, translationEdition, tafsirEdition);
  } catch (error) {
    console.warn("QuranMazid search failed, falling back to alquran.cloud:", error);
  }

  try {
    const shouldSearchTafsir = mode === "tafsir";
    const [arabicQuran, translationQuran, tafsirQuran] = await Promise.all([
      getQuranEdition("quran-uthmani"),
      getQuranEdition(translationEdition),
      shouldSearchTafsir ? getQuranEdition(tafsirEdition) : Promise.resolve<QuranApiFullQuran | null>(null)
    ]);
    const translationByNumber = new Map<number, QuranApiAyah>();
    const tafsirByNumber = new Map<number, QuranApiAyah>();

    for (const surah of translationQuran.surahs) {
      for (const ayah of surah.ayahs) {
        translationByNumber.set(ayah.number, ayah);
      }
    }

    for (const surah of tafsirQuran?.surahs || []) {
      for (const ayah of surah.ayahs) {
        tafsirByNumber.set(ayah.number, ayah);
      }
    }

    const results: Ayah[] = [];
    let count = 0;

    for (const surah of arabicQuran.surahs) {
      for (const arabicAyah of surah.ayahs) {
        const translationAyah = translationByNumber.get(arabicAyah.number);
        const tafsirAyah = tafsirByNumber.get(arabicAyah.number);
        const searchableText =
          mode === "arabic"
            ? arabicAyah.text
            : shouldSearchTafsir
              ? tafsirAyah?.text || ""
              : translationAyah?.text || "";

        if (!matchesSearchText(searchableText, normalizedQuery, mode, matchType)) {
          continue;
        }

        count += 1;

        if (results.length >= normalizedLimit) {
          continue;
        }

        results.push({
          number: arabicAyah.number,
          numberInSurah: arabicAyah.numberInSurah,
          juz: arabicAyah.juz,
          page: arabicAyah.page,
          arabicText: arabicAyah.text,
          translation: shouldSearchTafsir ? tafsirAyah?.text || "" : translationAyah?.text || "",
          audioUrl: audioUrlForAyah(arabicAyah.number),
          surahNumber: surah.number,
          surahName: surah.englishName || surah.name,
          arabicSurahName: surah.name,
          matchText: searchableText,
          matchSource: mode
        });
      }
    }

    return {
      source: "alquran.cloud",
      data: {
        query,
        mode,
        matchType,
        count,
        limit: normalizedLimit,
        translationEdition,
        tafsirEdition,
        translator: shouldSearchTafsir
          ? tafsirQuran?.edition.englishName || "Tafsir"
          : translationQuran.edition.englishName || "Saheeh International",
        results
      }
    };
  } catch (error) {
    return fallbackSearch(query, mode, normalizedLimit, matchType);
  }
}
