import { fallbackSurahDetails, fallbackSurahs } from "./data/fallbackSurahs.js";

const apiBase = process.env.QURAN_API_BASE || "https://api.alquran.cloud/v1";

async function requestJson(path) {
  const response = await fetch(`${apiBase}${path}`, {
    headers: {
      Accept: "application/json"
    }
  });

  if (!response.ok) {
    throw new Error(`Quran API request failed with ${response.status}`);
  }

  return response.json();
}

function normalizeSurah(surah) {
  return {
    number: surah.number,
    name: surah.englishName || surah.name,
    arabicName: surah.name,
    englishNameTranslation: surah.englishNameTranslation || surah.englishName,
    revelationType: surah.revelationType,
    revelationPlace: surah.revelationType === "Medinan" ? "Madinah" : "Makkah",
    numberOfAyahs: surah.numberOfAyahs
  };
}

function audioUrlForAyah(globalAyahNumber) {
  return `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${globalAyahNumber}.mp3`;
}

function normalizePageAyah(ayah, translationAyah) {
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

export async function getSurahs() {
  try {
    const payload = await requestJson("/surah");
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

export async function getSurah(number) {
  try {
    const payload = await requestJson(`/surah/${number}/editions/quran-uthmani,en.sahih`);
    const arabicSurah = payload.data[0];
    const translationSurah = payload.data[1];

    return {
      source: "alquran.cloud",
      data: {
        ...normalizeSurah(arabicSurah),
        translator: translationSurah.edition.englishName || "Saheeh International",
        ayahs: arabicSurah.ayahs.map((ayah, index) => ({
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

export async function getPage(page) {
  try {
    const [arabicPayload, translationPayload] = await Promise.all([
      requestJson(`/page/${page}/quran-uthmani`),
      requestJson(`/page/${page}/en.sahih`)
    ]);
    const arabicPage = arabicPayload.data;
    const translationPage = translationPayload.data;
    const translationByNumber = new Map(translationPage.ayahs.map((ayah) => [ayah.number, ayah]));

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
