import cors from "cors";
import "dotenv/config";
import express from "express";
import type { ErrorRequestHandler, RequestHandler } from "express";
import morgan from "morgan";

import { getPage, getSurah, getSurahs, searchQuran } from "./quranService.js";
import type { SearchMatchType, SearchMode } from "./types.js";

const app = express();
const port = Number(process.env.PORT || 4000);
const frontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:3000";

app.use(
  cors({
    origin: frontendOrigin
  })
);
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    service: "quran-web-backend",
    timestamp: new Date().toISOString()
  });
});

app.get("/api/surahs", async (req, res, next) => {
  try {
    res.json(await getSurahs());
  } catch (error) {
    next(error);
  }
});

app.get("/api/surahs/:number", async (req, res, next) => {
  try {
    const number = Number(req.params.number);

    if (!Number.isInteger(number) || number < 1 || number > 114) {
      return res.status(400).json({
        message: "Surah number must be between 1 and 114."
      });
    }

    return res.json(await getSurah(number));
  } catch (error) {
    return next(error);
  }
});

app.get("/api/pages/:page", async (req, res, next) => {
  try {
    const page = Number(req.params.page);

    if (!Number.isInteger(page) || page < 1 || page > 604) {
      return res.status(400).json({
        message: "Page number must be between 1 and 604."
      });
    }

    return res.json(await getPage(page));
  } catch (error) {
    return next(error);
  }
});

app.get("/api/search", async (req, res, next) => {
  try {
    const query = String(req.query.q || "").trim();
    const mode = String(req.query.mode || "translation");
    const matchType = String(req.query.matchType || "partial");
    const translationEdition = String(req.query.translationEdition || "en.sahih").trim();
    const tafsirEdition = String(req.query.tafsirEdition || "ar.muyassar").trim();
    const limit = Number(req.query.limit || 200);

    if (!query) {
      return res.status(400).json({
        message: "Search query is required."
      });
    }

    if (!["translation", "arabic", "tafsir"].includes(mode)) {
      return res.status(400).json({
        message: "Search mode must be translation, arabic, or tafsir."
      });
    }

    if (!["exact", "partial"].includes(matchType)) {
      return res.status(400).json({
        message: "Search match type must be exact or partial."
      });
    }

    if (!/^[a-z]{2}\.[a-z0-9-]+$/i.test(translationEdition) || !/^[a-z]{2}\.[a-z0-9-]+$/i.test(tafsirEdition)) {
      return res.status(400).json({
        message: "Edition identifiers are invalid."
      });
    }

    return res.json(
      await searchQuran(query, mode as SearchMode, Number.isFinite(limit) ? limit : 200, {
        matchType: matchType as SearchMatchType,
        translationEdition,
        tafsirEdition
      })
    );
  } catch (error) {
    return next(error);
  }
});

const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({
    message: "Route not found."
  });
};

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({
    message: "Unexpected server error."
  });
};

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});
