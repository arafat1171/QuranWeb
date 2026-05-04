import type { ReactNode } from "react";
import type { ApiResponse, SurahSummary } from "./types";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function fetchJson<T>(path: string): Promise<ApiResponse<T>> {
  const response = await fetch(`${apiUrl}${path}`);

  if (!response.ok) {
    throw new Error(`Request failed with ${response.status}`);
  }

  return response.json() as Promise<ApiResponse<T>>;
}

export function formatSurahNumber(number: number): string {
  return String(number).padStart(3, "0");
}

export function formatPageNumber(number: number): string {
  return number < 100 ? String(number).padStart(2, "0") : String(number);
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return "00:00";
  }

  const totalSeconds = Math.floor(seconds);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainingSeconds = totalSeconds % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
  }

  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

export function formatSearchSurahName(surah: SurahSummary): string {
  return surah.number === 80 ? "Abasa" : surah.name.replace(/^'/, "");
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unexpected request error.";
}

function normalizeHighlightText(text: string): string {
  return text
    .replace(/\uFEFF/g, "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/\u0640/g, "")
    .replace(/[Ø¥Ø£Ù±Ø¢Ø§]/g, "Ø§")
    .replace(/Ù‰/g, "ÙŠ")
    .replace(/Ø¤/g, "Ùˆ")
    .replace(/Ø¦/g, "ÙŠ")
    .replace(/Ø©/g, "Ù‡")
    .toLowerCase();
}

function buildNormalizedIndex(text: string): { normalizedText: string; originalIndexes: number[] } {
  let normalizedText = "";
  const originalIndexes: number[] = [];

  for (let index = 0; index < text.length; ) {
    const codePoint = text.codePointAt(index);

    if (!codePoint) {
      break;
    }

    const character = String.fromCodePoint(codePoint);
    const normalizedCharacter = normalizeHighlightText(character);

    for (const normalizedPart of normalizedCharacter) {
      normalizedText += normalizedPart;
      originalIndexes.push(index);
    }

    index += character.length;
  }

  return {
    normalizedText,
    originalIndexes
  };
}

function nextCharacterIndex(text: string, index: number): number {
  const codePoint = text.codePointAt(index);

  if (!codePoint) {
    return index + 1;
  }

  return index + String.fromCodePoint(codePoint).length;
}

export function highlightSearchTerm(text: string, query: string): ReactNode {
  const normalizedQuery = normalizeHighlightText(query.trim());

  if (!normalizedQuery) {
    return text;
  }

  const { normalizedText, originalIndexes } = buildNormalizedIndex(text);
  const nodes: ReactNode[] = [];
  let normalizedIndex = 0;
  let originalCursor = 0;
  let highlightIndex = 0;

  while (normalizedIndex < normalizedText.length) {
    const matchIndex = normalizedText.indexOf(normalizedQuery, normalizedIndex);

    if (matchIndex === -1) {
      break;
    }

    const originalStart = originalIndexes[matchIndex];
    const originalLastMatchIndex = originalIndexes[matchIndex + normalizedQuery.length - 1];
    const originalEnd = nextCharacterIndex(text, originalLastMatchIndex);

    if (originalStart > originalCursor) {
      nodes.push(text.slice(originalCursor, originalStart));
    }

    nodes.push(
      <mark className="searchHighlight" key={`${originalStart}-${originalEnd}-${highlightIndex}`}>
        {text.slice(originalStart, originalEnd)}
      </mark>
    );

    originalCursor = originalEnd;
    normalizedIndex = matchIndex + normalizedQuery.length;
    highlightIndex += 1;
  }

  if (nodes.length === 0) {
    return text;
  }

  if (originalCursor < text.length) {
    nodes.push(text.slice(originalCursor));
  }

  return nodes;
}
