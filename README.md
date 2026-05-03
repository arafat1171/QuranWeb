# Quran Web

This workspace contains a Next.js frontend and a Node.js/Express backend.

## Backend

```bash
cd Backend
npm install
npm run dev
```

The backend runs at `http://localhost:4000` by default and exposes:

- `GET /api/health`
- `GET /api/surahs`
- `GET /api/surahs/:number`

## Frontend

```bash
cd Frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:3000` by default. Set `NEXT_PUBLIC_API_URL` in `Frontend/.env.local` if your backend runs elsewhere.

Reader routes use the surah number, for example:

- `http://localhost:3000/1`
- `http://localhost:3000/2`

The UI includes a QuranMazid-style icon rail, responsive surah drawer, ayah reader, ayah audio playback, ayah search, and persisted font settings.

## Validation

```bash
cd Backend
npm run lint

cd ../Frontend
npm run lint
npm run build
```
