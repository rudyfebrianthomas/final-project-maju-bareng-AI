# final-project-maju-bareng-AI

[![Express](https://img.shields.io/badge/Express-5.3.0-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Google GenAI](https://img.shields.io/badge/Google_GenAI-2.28.0-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![Multer](https://img.shields.io/badge/Multer-2.4.0-FF6F00?style=for-the-badge)](https://github.com/expressjs/multer)
[![Vitest](https://img.shields.io/badge/Vitest-5.1.2-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)

Multimodal Indonesian IT career consultant chatbot ("Tech Career Buddy") supporting text messages as well as PDF CV, image, and audio attachments, built with Express 5, Multer, `@google/genai`, and vanilla ES modules.

**Live Demo:** [https://final-project-maju-bareng-ai.vercel.app](https://final-project-maju-bareng-ai.vercel.app)

![final-project-maju-bareng-AI preview](public/preview.webp)

## ✨ Features

- **Multimodal Chat Endpoint (`POST /api/chat`)**: Accepts multipart form uploads containing a text prompt, a file attachment (field `file` or `image`), or both, enforcing a 20 MB size limit in memory.
- **Format-Aware Default Prompts**: Automatically pairs PDF, audio, and image uploads lacking text with Indonesian career-consulting prompts for CV review, mock interview feedback, or IT visual analysis.
- **Persona Guardrails (`SYSTEM_PROMPT.md`)**: Loads the `SYSTEM_PROMPT.md` system instruction for Gemini (defaulting to `gemini-2.5-flash`), falling back to `FALLBACK_SYSTEM_INSTRUCTION` if the prompt file is unavailable.
- **Interactive Frontend (`public/`)**: Auto-resizing message composer with `Enter`-to-submit, live image/icon attachment previews, Markdown-rendered bot replies, and one-click chat reset.

## 🧱 Architecture

The Express server (`server.js`) serves static frontend assets from `public/` and routes `POST /api/chat` through Multer memory-storage validation before `src/services/gemini.js` encodes any uploaded file as base64 `inlineData` and invokes `@google/genai`. When imported in serverless environments, `server.js` exports the Express app without calling `app.listen()`.

```mermaid
flowchart LR
  A["Vanilla JS Chat UI"] -->|"Multipart FormData"| B["Express & Multer"]
  B --> C["MIME & 20 MB Validation"]
  B --> D[("Google Gemini API")]

  style A fill:#eff6ff,stroke:#3b82f6,color:#1e3a8a
  style B fill:#ecfdf5,stroke:#10b981,color:#065f46
  style C fill:#fefce8,stroke:#eab308,color:#713f12
  style D fill:#f5f3ff,stroke:#8b5cf6,color:#4c1d95
```

> [!NOTE]
> `src/services/gemini.js` caches the `GoogleGenAI` client instance per `GEMINI_API_KEY` and selects `process.env.GEMINI_MODEL || 'gemini-2.5-flash'` on each request.

> [!IMPORTANT]
> Only `image/*`, `audio/*`, and `application/pdf` files up to `20 MB` are accepted by `src/middleware/upload.js`; unsupported MIME types or oversized files return HTTP `400`.

## 🛠️ Tech Stack

| Category | Technology | Role |
| :--- | :--- | :--- |
| Runtime & Server | Express `5.3.0`, CORS `2.8.6`, dotenv `18.0.7` | HTTP routing, static serving, and environment config |
| AI SDK | @google/genai `2.28.0` | Multimodal Gemini `generateContent` requests |
| File Upload | Multer `2.4.0` | In-memory multipart upload parsing and size/MIME filtering |
| Frontend | Vanilla HTML, CSS, ES Modules | Zero-build chat interface in `public/` |
| Testing | Vitest `5.1.2`, Supertest `7.3.2`, jsdom `31.2.0` | Backend route/middleware/service and frontend DOM tests |

## 🚀 Getting Started

### Prerequisites

- Node.js `20+`
- npm
- A Google Gemini API key from Google AI Studio

### Local Setup

```bash
git clone https://github.com/rudyfebrianthomas/final-project-maju-bareng-AI.git
cd final-project-maju-bareng-AI
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Set `GEMINI_API_KEY` (and optionally `PORT` and `GEMINI_MODEL`) in `.env` before sending chat requests.

## 📜 Scripts

```bash
npm start              # Start Express server with Node.js
npm run dev            # Start Express server with node --watch auto-reload
npm test               # Run Vitest in watch mode
npm run test:run       # Run Vitest suite once
npm run test:coverage  # Run Vitest with V8 coverage report
```

## 🔌 API

| Method & Route | Purpose | Key Responses |
| :--- | :--- | :--- |
| `GET /` | Serve the static chat interface (`public/index.html`) | `200` |
| `POST /api/chat` | Submit text `message` and/or `file` (`image/*`, `audio/*`, `application/pdf`, max 20 MB) to Gemini | `200`, `400`, `500` |

## 🧪 Testing

Vitest (`vitest.config.mjs`) runs backend tests in `node` and frontend tests in `jsdom` via `tests/setup.js`:

- `tests/backend/`: Integration and unit tests for `/api/chat` (`chatRoute.test.js`), Multer upload limits/MIME filtering (`upload.test.js`), and Gemini prompt/part builders (`gemini.test.js`).
- `tests/frontend/`: DOM and unit tests for attachment classification, file previews, Markdown rendering, chat message state, API requests, and `initChatApp`.

## 📁 Project Structure

```text
final-project-maju-bareng-AI/
├── public/
│   ├── js/
│   │   ├── components/
│   │   ├── constants/
│   │   ├── services/
│   │   ├── utils/
│   │   └── main.js
│   ├── index.html
│   ├── preview.webp
│   └── style.css
├── src/
│   ├── constants/
│   ├── middleware/
│   ├── routes/
│   └── services/
├── tests/
│   ├── backend/
│   ├── frontend/
│   └── setup.js
├── .env.example
├── package.json
├── server.js
├── SYSTEM_PROMPT.md
└── vitest.config.mjs
```
