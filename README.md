# ECHOES — AI Memory Archaeology Engine

**Every fragment has a story. Every story leaves traces.**

ECHOES transforms scattered project notes, meeting records, memos, and conversation exports (`.txt`, `.pdf`, `.docx`) into connected events, chronological timelines, interactive knowledge graphs, missing-context findings, and evidence-grounded narratives powered by the **Fireworks AI / Nexus-compatible API**.

---

## Key Capabilities

1. **Memory Vault** — Drag-and-drop upload for `TXT`, `PDF`, and `DOCX` files (plus `MD`, `CSV`, `JSON`, and direct text paste), real server-side text extraction, file management, and entity inspection.
2. **Timeline Reconstruction** — Chronological event sequencing with verbatim supporting quotes, source links, confidence labels, and strict preservation of unknown dates (never invented).
3. **Connection Map** — Interactive React Flow (`@xyflow/react`) graph linking people, documents, events, decisions, and milestones with pan, zoom, node filtering, minimap, and evidence inspector.
4. **The Missing Chapter** — Detects contradictions, missing explanations, unresolved decisions, and timeline gaps while clearly separating **Confirmed facts** from **Possible interpretations**.
5. **Reconstructed Story** — Generates an editorial narrative covering the original idea, key developments, warnings, direction shifts, documented outcome, and unanswered questions, with one-click Markdown export.
6. **Optional Fictional Demo (`Project Aurora`)** — Four clearly labeled fictional records illustrating an unattributed recommendation-engine pivot, ready to inspect or run through your live Fireworks Nexus endpoint.

---

## Architecture

- **Frontend**: React 19, Vite, Tailwind CSS v4, `@xyflow/react`, `lucide-react`
- **Backend**: Node.js + Express (`server.ts`, runs single-port on port `3000`)
- **Document Extraction**: `unpdf` (PDF), `mammoth` (DOCX), UTF-8 reader (TXT/MD/CSV/JSON), `multer` in-memory upload validation (10 MB max per file)
- **AI Integration**: Server-side Fireworks Nexus OpenAI-compatible `/chat/completions` client (`server/fireworks.ts`) with strict `zod` JSON validation and zero simulated fallback responses

> Note: API credentials stay strictly on the server inside `process.env` and are never exposed to client code or logs.

---

## Prerequisites

- **Node.js** `v20+` (`v22.18+` recommended if running `npm run start` directly with `node server.ts`)
- **npm**
- A **Fireworks AI / Nexus** API key

---

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` (or `.env.local`) and fill in your Fireworks Nexus credentials:

```bash
cp .env.example .env
```

```env
FIREWORKS_API_KEY="your-fireworks-api-key"
FIREWORKS_BASE_URL="https://api.fireworks.ai/inference/v1"
FIREWORKS_MODEL="accounts/fireworks/routers/auto"
PORT="3000"
APP_URL="http://localhost:3000"
```

### 3. Run Locally (Development)

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### 4. Production Build & Start

Build the frontend bundle into `dist/`, then start the Express server in production mode so it serves the built static assets:

```bash
npm run build
```

On macOS / Linux:

```bash
NODE_ENV=production npm run start
```

On Windows (PowerShell):

```powershell
$env:NODE_ENV="production"; npm run start
```

### 5. Type Checking

```bash
npm run lint
```

---

## Backend API Endpoints

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/config/status` | `GET` | Reports whether `FIREWORKS_API_KEY` is present and which router/host is active (never exposes secrets) |
| `/api/config/test` | `POST` | Sends a minimal connectivity request to Fireworks Nexus Auto and returns exact HTTP status and sanitized error |
| `/api/documents/extract` | `POST` | Multipart upload endpoint (`files` field, max 10 files, 10 MB each) extracting text from `TXT`, `MD`, `CSV`, `JSON`, `PDF`, and `DOCX` files |
| `/api/analyze/documents` | `POST` | Document-level extraction of dates, people, entities, decisions, and quotes |
| `/api/analyze/events` | `POST` | Extracts events with verbatim evidence and explicit unknown dates |
| `/api/analyze/timeline` | `POST` | Document insights + chronological timeline reconstruction |
| `/api/analyze/relationships` | `POST` | Builds knowledge graph nodes and directed edges |
| `/api/analyze/missing-chapter` | `POST` | Identifies contradictions, missing explanations, unresolved decisions, and gaps |
| `/api/analyze/story` | `POST` | Generates evidence-grounded reconstructed narrative |
| `/api/analyze/full` | `POST` | Runs the complete multi-stage Fireworks Nexus pipeline and returns real token usage & latency |

---

## Verifying Fireworks Nexus Usage

1. Configure `FIREWORKS_API_KEY` (and optional `FIREWORKS_BASE_URL` / `FIREWORKS_MODEL`) in your server environment.
2. Upload your documents (or load **Project Aurora Demo**) and click **Analyze via Nexus**.
3. Once finished, check the **Overview → Fireworks Nexus Backend** card for the real model name, prompt tokens, completion tokens, call count, and latency returned by the API.
4. Cross-check the same model and token activity inside your Fireworks / Nexus Usage & Savings dashboard. Never include API keys in screenshots or commits.

---

## Error Handling Guarantees

- If `FIREWORKS_API_KEY` is missing or invalid, the backend returns HTTP `503` / `502` with a clear error banner in the UI.
- If a PDF contains only scanned images without selectable text, extraction reports the limitation clearly instead of returning blank data.
- Malformed or schema-invalid model responses are caught via `zod` validation and surfaced explicitly—ECHOES never fakes a successful AI response.
