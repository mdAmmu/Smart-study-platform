# Smart Study Platform – Backend

Node.js + Express + TypeScript backend with Gemini AI integration.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env` and set `GEMINI_API_KEY`.
3. `npm run dev` (development with tsx watch) or `npm run build` then `npm start`.

## Endpoints

- `GET /health` – Health check
- `POST /api/gemini/chat` – Body: `{ "prompt": "your prompt" }`, returns `{ "result": "..." }`
