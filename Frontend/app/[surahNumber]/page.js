import QuranBrowser from "../../components/QuranBrowser";

export default async function SurahPage({ params }) {
  const { surahNumber } = await params;
  const parsedNumber = Number(surahNumber);
  const initialSurahNumber =
    Number.isInteger(parsedNumber) && parsedNumber >= 1 && parsedNumber <= 114 ? parsedNumber : 1;

  return <QuranBrowser initialSurahNumber={initialSurahNumber} />;
}
