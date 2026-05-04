import type { FallbackSurah, SurahDetail } from "../types.js";

export const fallbackSurahs: FallbackSurah[] = [
  {
    number: 1,
    name: "Al-Fatihah",
    englishName: "The Opening",
    revelationType: "Meccan",
    numberOfAyahs: 7
  },
  {
    number: 2,
    name: "Al-Baqarah",
    englishName: "The Cow",
    revelationType: "Medinan",
    numberOfAyahs: 286
  },
  {
    number: 3,
    name: "Ali 'Imran",
    englishName: "Family of Imran",
    revelationType: "Medinan",
    numberOfAyahs: 200
  },
  {
    number: 18,
    name: "Al-Kahf",
    englishName: "The Cave",
    revelationType: "Meccan",
    numberOfAyahs: 110
  },
  {
    number: 36,
    name: "Ya-Sin",
    englishName: "Ya Sin",
    revelationType: "Meccan",
    numberOfAyahs: 83
  },
  {
    number: 55,
    name: "Ar-Rahman",
    englishName: "The Beneficent",
    revelationType: "Medinan",
    numberOfAyahs: 78
  },
  {
    number: 67,
    name: "Al-Mulk",
    englishName: "The Sovereignty",
    revelationType: "Meccan",
    numberOfAyahs: 30
  },
  {
    number: 112,
    name: "Al-Ikhlas",
    englishName: "Sincerity",
    revelationType: "Meccan",
    numberOfAyahs: 4
  }
];

export const fallbackSurahDetails: Record<number, SurahDetail> = {
  1: {
    number: 1,
    name: "Al-Fatihah",
    arabicName: "الفاتحة",
    englishNameTranslation: "The Opening",
    revelationType: "Meccan",
    revelationPlace: "Makkah",
    numberOfAyahs: 7,
    translator: "Saheeh International",
    ayahs: [
      {
        number: 1,
        numberInSurah: 1,
        arabicText: "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
        translation: "In the name of Allah, the Entirely Merciful, the Especially Merciful.",
        audioUrl: "https://cdn.islamic.network/quran/audio/128/ar.alafasy/1.mp3"
      },
      {
        number: 2,
        numberInSurah: 2,
        arabicText: "ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ",
        translation: "All praise is due to Allah, Lord of the worlds.",
        audioUrl: "https://cdn.islamic.network/quran/audio/128/ar.alafasy/2.mp3"
      },
      {
        number: 3,
        numberInSurah: 3,
        arabicText: "ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
        translation: "The Entirely Merciful, the Especially Merciful.",
        audioUrl: "https://cdn.islamic.network/quran/audio/128/ar.alafasy/3.mp3"
      },
      {
        number: 4,
        numberInSurah: 4,
        arabicText: "مَٰلِكِ يَوْمِ ٱلدِّينِ",
        translation: "Sovereign of the Day of Recompense.",
        audioUrl: "https://cdn.islamic.network/quran/audio/128/ar.alafasy/4.mp3"
      },
      {
        number: 5,
        numberInSurah: 5,
        arabicText: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ",
        translation: "It is You we worship and You we ask for help.",
        audioUrl: "https://cdn.islamic.network/quran/audio/128/ar.alafasy/5.mp3"
      },
      {
        number: 6,
        numberInSurah: 6,
        arabicText: "ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ",
        translation: "Guide us to the straight path.",
        audioUrl: "https://cdn.islamic.network/quran/audio/128/ar.alafasy/6.mp3"
      },
      {
        number: 7,
        numberInSurah: 7,
        arabicText: "صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ",
        translation: "The path of those upon whom You have bestowed favor.",
        audioUrl: "https://cdn.islamic.network/quran/audio/128/ar.alafasy/7.mp3"
      }
    ]
  }
};
