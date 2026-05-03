import cors from "cors";
import "dotenv/config";
import express from "express";
import morgan from "morgan";

import { getPage, getSurah, getSurahs } from "./quranService.js";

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

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found."
  });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({
    message: "Unexpected server error."
  });
});

app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});
