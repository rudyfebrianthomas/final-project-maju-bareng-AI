# final-project-maju-bareng-AI

[![Express](https://img.shields.io/badge/Express-5.3.0-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-2.5_Flash-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules_%2B_CJS-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Vitest](https://img.shields.io/badge/Vitest-5.1.2-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![License: ISC](https://img.shields.io/badge/License-ISC-64748B?style=for-the-badge)](package.json)

Multimodal IT career consultant chatbot (**Tech Career Buddy**) built with Express 5, Multer, `@google/genai`, and a modular vanilla JavaScript frontend. Supports Indonesian conversational career guidance alongside PDF (CV/resume), image (portfolio/certificate), and audio (mock interview) file uploads.

🔗 **Live Demo:** [final-project-maju-bareng-ai.vercel.app](https://final-project-maju-bareng-ai.vercel.app)

![Tech Career Buddy Preview](public/preview.webp)

## ✨ Features

- **Chat Interface (`public/index.html` & `public/js/main.js`)**:
  - Auto-expanding textarea capped at `140px`, `Enter` to send and `Shift+Enter` for newlines, plus `Reset Chat` to clear the conversation back to the initial greeting.
  - Renders Markdown bot replies (`marked` with GFM/line-breaks when loaded, or regex-escaped fallback in `public/js/utils/markdown.js`).
  - Disables submit during pending requests and displays inline server or network error paragraphs.
- **Multimodal Attachment Preview (`public/js/components/filePreview.js` & `chatMessages.js`)**:
  - Accepts `image/*`, `application/pdf`, and `audio/*` attachments up to `20 MB`.
  - Previews images via `FileReader` before send and renders inline image previews, `<audio controls>`, or PDF file badges in sent user chat bubbles.
- **Backend Upload & Gemini Integration (`src/routes/chat.js`, `src/middleware/upload.js`, `src/services/gemini.js`)**:
  - Accepts `POST /api/chat` `multipart/form-data` payloads via either `file` or `image` fields in memory (`multer.memoryStorage()`), returning `400` JSON on missing message+file, unsupported MIME types, or files exceeding `20 MB`.
  - Loads system instructions from `SYSTEM_PROMPT.md` (with fallback instruction in `src/constants/chat.js`), injects tailored Indonesian default prompts when a file is sent without text, and caches the `GoogleGenAI` client by `GEMINI_API_KEY`.

## 🧱 Architecture

`server.js` serves static assets from `public/` and mounts `POST /api/chat` (`src/routes/chat.js`). When run locally (`require.main === module`), Express listens on `PORT` (`3000` by default); when imported in serverless environments such as Vercel, `server.js` exports the Express `app` directly.

```mermaid
flowchart LR
  UI["Vanilla JS Frontend (public/js/)"] -->|"POST /api/chat (FormData)"| ROUTE["Express Router (src/routes/chat.js)"]
  ROUTE -->|"20 MB + MIME filter"| MULTER["Multer Memory Upload (src/middleware/upload.js)"]
  MULTER -->|"Base64 inlineData + prompt"| GEMINI["Gemini Service (src/services/gemini.js)"]
  GEMINI -->|"SYSTEM_PROMPT.md"| API["@google/genai (gemini-2.5-flash)"]

  style UI fill:#eff6ff,stroke:#3b82f6,color:#1e3a8a
  style ROUTE fill:#ecfdf5,stroke:#10b981,color:#065f46
  style MULTER fill:#fefce8,stroke:#eab308,color:#713f12
  style GEMINI fill:#f5f3ff,stroke:#8b5cf6,color:#4c1d95
  style API fill:#fef2f2,stroke:#ef4444,color:#7f1d1d
```

> [!IMPORTANT]
> Requires `GEMINI_API_KEY` in `.env` (or environment variables) before sending requests to `/api/chat`.

> [!NOTE]
> Uploaded files stay in memory buffers only for the duration of the request and are never written to disk.

## 🛠️ Tech Stack

| Category | Technology | Role |
| --- | --- | --- |
| Backend | Express (`^5.3.0`) | HTTP server, static hosting, and `/api/chat` route |
| AI SDK | `@google/genai` (`^2.28.0`) | Gemini `generateContent` multimodal inference |
| File Upload | Multer (`^2.4.0`) | In-memory multipart parsing, MIME & `20 MB` validation |
| Middleware | `cors` (`^2.8.6`), `dotenv` (`^18.0.7`) | CORS headers and `.env` environment loading |
| Frontend | Vanilla JS (ES Modules) + CSS + `marked` CDN | Modular DOM controllers, attachment previews, Markdown rendering |
| Testing | Vitest (`^5.1.2`), Supertest (`^7.3.2`), `jsdom` | Backend API/service/upload tests and frontend DOM tests |

## 🚀 Getting Started

1. **Install dependencies**:

   ```bash
   npm install
   ```

2. **Configure environment variables**:

   ```bash
   cp .env.example .env
   ```

   Update `.env` with your credentials:

   ```bash
   PORT=3000
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```

3. **Start the server**:

   ```bash
   npm run dev
   ```

## 📜 Scripts

```bash
npm start             # Start Express server with Node.js
npm run dev           # Start Express server with Node --watch
npm test              # Run Vitest in watch mode
npm run test:run      # Run Vitest suite once
npm run test:coverage # Run Vitest with V8 coverage report
```

## 🔌 API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/` | Serve `public/index.html` |
| `POST` | `/api/chat` | Send `message` and/or `file` (`image`, `pdf`, `audio` <= 20 MB); returns `{ reply }` or `{ error }` |

## 🧪 Testing

Vitest runs backend Express/Multer/Gemini tests (`tests/backend/` via Supertest) and frontend DOM controller tests (`tests/frontend/` via `jsdom`):

```bash
npm run test:coverage
```

## 📁 Project Structure

```text
final-project-maju-bareng-AI/
├── public/
│   ├── js/
│   │   ├── components/
│   │   │   ├── chatMessages.js
│   │   │   └── filePreview.js
│   │   ├── constants/
│   │   │   └── chat.js
│   │   ├── services/
│   │   │   └── chatApi.js
│   │   ├── utils/
│   │   │   └── markdown.js
│   │   └── main.js
│   ├── index.html
│   ├── preview.webp
│   └── style.css
├── src/
│   ├── constants/chat.js
│   ├── middleware/upload.js
│   ├── routes/chat.js
│   └── services/gemini.js
├── tests/
│   ├── setup.js
│   ├── backend/
│   └── frontend/
├── .env.example
├── server.js
├── SYSTEM_PROMPT.md
└── vitest.config.mjs
```
