import { Monitor, Moon, Palette, Sun } from "lucide-react";
import type {
  FontOption,
  FontSettings,
  JuzItem,
  RecentNavigationItem,
  SearchEditionGroup,
  SearchFilterConfig,
  SearchMatchOption,
  SearchModeOption,
  ThemeOption
} from "./types";

export const defaultRecentNavigation: RecentNavigationItem[] = [
  {
    id: "search-translation-alas",
    type: "search",
    mode: "translation",
    query: "alas"
  }
];

export const defaultSearchFilters: SearchFilterConfig = {
  mode: "translation",
  matchType: "exact",
  translationEdition: "en.sahih",
  tafsirEdition: "en.ibnkathir"
};

export const searchModeOptions: SearchModeOption[] = [
  { value: "translation", label: "Translation Match" },
  { value: "tafsir", label: "Tafsir Match" },
  { value: "arabic", label: "Arabic Match" }
];

export const searchMatchOptions: SearchMatchOption[] = [
  { value: "exact", label: "Exact Match" },
  { value: "partial", label: "Partial Match" }
];

export const translationEditionGroups: SearchEditionGroup[] = [
  {
    language: "English",
    editions: [
      { identifier: "en.sahih", label: "Saheeh International" },
      { identifier: "en.pickthall", label: "Mohammed Marmaduke William Pickthall" },
      { identifier: "en.yusufali", label: "Abdullah Yusuf Ali" },
      { identifier: "en.itani", label: "Clear Quran - Talal Itani" }
    ]
  },
  {
    language: "Albanian",
    editions: [
      { identifier: "sq.ahmeti", label: "Sherif Ahmeti" },
      { identifier: "sq.nahi", label: "Hasan Efendi Nahi" },
      { identifier: "sq.mehdiu", label: "Feti Mehdiu" }
    ]
  },
  {
    language: "Amharic",
    editions: [{ identifier: "am.sadiq", label: "Sadiq & Sani Habib" }]
  },
  {
    language: "Assamese",
    editions: []
  },
  {
    language: "Azeri",
    editions: [
      { identifier: "az.mammadaliyev", label: "Vasim Mammadaliyev and Ziya Bunyadov" },
      { identifier: "az.musayev", label: "Alikhan Musayev" }
    ]
  },
  {
    language: "Bengali",
    editions: [
      { identifier: "bn.bengali", label: "Muhiuddin Khan" },
      { identifier: "bn.hoque", label: "Zohurul Hoque" }
    ]
  }
];

export const tafsirEditionGroups: SearchEditionGroup[] = [
  {
    language: "English Tafsir",
    editions: [{ identifier: "en.ibnkathir", label: "Ibn Kathir" }]
  },
  {
    language: "Arabic Tafsir",
    editions: [
      { identifier: "ar.muyassar", label: "King Fahad Quran Complex" },
      { identifier: "ar.jalalayn", label: "Jalal ad-Din al-Mahalli and al-Suyuti" },
      { identifier: "ar.qurtubi", label: "Tafseer Al Qurtubi" },
      { identifier: "ar.waseet", label: "Tafseer Al-Waseet" },
      { identifier: "ar.baghawi", label: "Tafseer Al-Baghawi" }
    ]
  }
];

export const defaultSettings: FontSettings = {
  arabicFont: "kfgq",
  arabicFontSize: 34,
  translationFontSize: 16,
  themeMode: "light"
};

export const uthmaniFonts: FontOption[] = [
  { value: "kfgq", label: "KFGQ" },
  { value: "hafs", label: "KFGQ V2" },
  { value: "system", label: "Al Mushaf" },
  { value: "me-quran", label: "Me Quran" },
  { value: "pdms-saleem", label: "PDMS Saleem Quran" },
  { value: "pdms-islamic", label: "PDMS Islamic" },
  { value: "al-qalam", label: "Al Qalam Quran Majeed" },
  { value: "amiri", label: "Amiri Quran" }
];

export const indopakFonts: FontOption[] = [
  { value: "noor-e-huda", label: "Noor E Huda" },
  { value: "noor-e-hedayet", label: "Noor E Hedayet" },
  { value: "noor-e-hira", label: "Noor E Hira" }
];

export const arabicFonts = [...uthmaniFonts, ...indopakFonts];

export const themeModes: ThemeOption[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "sepia", label: "Sepia", Icon: Palette },
  { value: "system", label: "System", Icon: Monitor }
];

export const juzList: JuzItem[] = [
  { number: 1, summary: "Al Fatihah & More", surahNumbers: [1, 2] },
  { number: 2, summary: "Al Baqarah & More", surahNumbers: [2] },
  { number: 3, summary: "Al Baqarah & More", surahNumbers: [2, 3] },
  { number: 4, summary: "Ali 'Imran & More", surahNumbers: [3, 4] },
  { number: 5, summary: "An Nisa & More", surahNumbers: [4] },
  { number: 6, summary: "An Nisa & More", surahNumbers: [4, 5] },
  { number: 7, summary: "Al Ma'idah & More", surahNumbers: [5, 6] },
  { number: 8, summary: "Al An'am & More", surahNumbers: [6, 7] },
  { number: 9, summary: "Al A'raf & More", surahNumbers: [7, 8] },
  { number: 10, summary: "Al Anfal & More", surahNumbers: [8, 9] },
  { number: 11, summary: "At Tawbah & More", surahNumbers: [9, 10, 11] },
  { number: 12, summary: "Hud & More", surahNumbers: [11, 12] },
  { number: 13, summary: "Yusuf & More", surahNumbers: [12, 13, 14] },
  { number: 14, summary: "Al Hijr & More", surahNumbers: [15, 16] },
  { number: 15, summary: "Al Isra & More", surahNumbers: [17, 18] },
  { number: 16, summary: "Al Kahf & More", surahNumbers: [18, 19, 20] },
  { number: 17, summary: "Al Anbiya & More", surahNumbers: [21, 22] },
  { number: 18, summary: "Al Mu'minun & More", surahNumbers: [23, 24, 25] },
  { number: 19, summary: "Al Furqan & More", surahNumbers: [25, 26, 27] },
  { number: 20, summary: "An Naml & More", surahNumbers: [27, 28, 29] },
  { number: 21, summary: "Al Ankabut & More", surahNumbers: [29, 30, 31, 32, 33] },
  { number: 22, summary: "Al Ahzab & More", surahNumbers: [33, 34, 35, 36] },
  { number: 23, summary: "Ya-Sin & More", surahNumbers: [36, 37, 38, 39] },
  { number: 24, summary: "Az Zumar & More", surahNumbers: [39, 40, 41] },
  { number: 25, summary: "Fussilat & More", surahNumbers: [41, 42, 43, 44, 45] },
  { number: 26, summary: "Al Ahqaf & More", surahNumbers: [46, 47, 48, 49, 50, 51] },
  { number: 27, summary: "Adh Dhariyat & More", surahNumbers: [51, 52, 53, 54, 55, 56, 57] },
  { number: 28, summary: "Al Mujadila & More", surahNumbers: [58, 59, 60, 61, 62, 63, 64, 65, 66] },
  { number: 29, summary: "Al Mulk & More", surahNumbers: [67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77] },
  {
    number: 30,
    summary: "An Naba & More",
    surahNumbers: Array.from({ length: 37 }, (_, index) => index + 78)
  }
];

export const pageList = Array.from({ length: 604 }, (_, index) => index + 1);
