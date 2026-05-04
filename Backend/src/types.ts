export type DataSource = "alquran.cloud" | "quranmazid.com" | "fallback";
export type SearchMode = "translation" | "arabic" | "tafsir";
export type SearchMatchType = "exact" | "partial";

export interface FallbackSurah {
  number: number;
  name: string;
  englishName: string;
  revelationType: string;
  numberOfAyahs: number;
}

export interface SurahSummary {
  number: number;
  name: string;
  arabicName: string;
  englishNameTranslation: string;
  revelationType: string;
  revelationPlace?: string;
  numberOfAyahs: number;
}

export interface Ayah {
  number: number;
  numberInSurah: number;
  juz?: number;
  page?: number;
  arabicText: string;
  translation: string;
  audioUrl: string;
  surahNumber?: number;
  surahName?: string;
  arabicSurahName?: string;
  matchText?: string;
  matchSource?: SearchMode;
}

export interface SurahDetail extends SurahSummary {
  translator?: string;
  ayahs: Ayah[];
}

export interface PageDetail {
  page: number;
  translator: string;
  ayahs: Ayah[];
}

export interface SurahListResponse {
  source: DataSource;
  data: SurahSummary[];
}

export interface SurahDetailResponse {
  source: DataSource;
  data: SurahDetail;
}

export interface PageResponse {
  source: DataSource;
  data: PageDetail;
}

export interface SearchResponse {
  source: DataSource;
  data: {
    query: string;
    mode: SearchMode;
    matchType: SearchMatchType;
    count: number;
    limit: number;
    translationEdition?: string;
    tafsirEdition?: string;
    translator?: string;
    results: Ayah[];
  };
}
