# Smart Study Platform

Monorepo with **frontend** (Next.js) and **backend** (Node.js + Gemini).

## Tech Stack

### Frontend (`/frontend`)

| Category            | Technology                          |
|---------------------|-------------------------------------|
| Framework           | Next.js (App Router), React, TypeScript |
| Styling             | TailwindCSS                         |
| Canvas              | Fabric.js                           |
| State               | Zustand                             |
| File parsing        | pdfjs-dist, pdf-lib, mammoth, sharp, pptxgenjs |
| Export              | jspdf, html-to-image                |
| AI (future)         | Gemini (via backend API)            |

### Backend (`/backend`)

- Node.js, Express, TypeScript
- Gemini AI (`@google/generative-ai`)

## Quick start

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

Runs at [http://localhost:3000](http://localhost:3000).

**Backend**

```bash
cd backend
cp .env.example .env
# Set GEMINI_API_KEY in .env
npm install
npm run dev
```

Runs at [http://localhost:3001](http://localhost:3001).

## Project structure

```
Smart-study-platfrom/
├── frontend/
│   ├── app/              # Next.js App Router (layout, page, api)
│   ├── components/       # ui, canvas (Fabric.js)
│   ├── lib/              # canvas, pdf, docx, images, pptx, export, gemini
│   ├── stores/           # Zustand
│   ├── hooks/
│   ├── types/
│   └── public/
├── backend/
│   └── src/
│       ├── index.ts
│       ├── routes/       # gemini
│       ├── services/     # gemini
│       └── lib/
└── README.md
```
