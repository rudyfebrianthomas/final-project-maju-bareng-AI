# Tech Career Buddy

[![Node.js](https://img.shields.io/badge/Node.js-CommonJS-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.3.0-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-%40google%2Fgenai-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Vitest](https://img.shields.io/badge/Vitest-5.1.2-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![License](https://img.shields.io/badge/License-ISC-blue?style=for-the-badge)](#tech-career-buddy)

**Tech Career Buddy** is a multimodal IT career consulting chatbot built with Express 5, vanilla ES module frontend components, and the Google Gemini SDK. Users can ask software engineering career questions in Indonesian and attach PDFs (CVs/portfolios), images (certificates/UI screenshots), or audio recordings (mock interviews) for real-time AI feedback.

**Live Demo:** [final-project-maju-bareng-ai.vercel.app](https://final-project-maju-bareng-ai.vercel.app/)

![Tech Career Buddy chat interface preview](public/preview.webp)

## ✨ Features

- **IT Career Mentoring & Guardrails**: Loads persona instructions from `SYSTEM_PROMPT.md` (with a built-in fallback in `src/constants/chat.js`) to answer questions on coding roadmaps, tech stacks, ATS-friendly CVs, portfolios, certifications, and interviews while politely declining non-IT topics.
- **Multimodal Attachment Support**: Accepts `image/*`, `application/pdf`, and `audio/*` uploads up to **20 MB** (`MAX_FILE_SIZE_BYTES`) on either the `file` or `image` multipart field, applying a tailored default prompt when a file is sent without text.
- **Client-Side Attachment Preview**: Classifies selected files via `public/js/utils/attachment.js` to render inline image thumbnails (`FileReader`), PDF/audio badges, cancel controls, and an unsupported-file alert before submission.
- **Rich Chat Composer & Markdown Replies**: Supports `Enter` to send, `Shift+Enter` for newlines, textarea auto-resizing up to `140px`, loading feedback, chat reset (`Reset Chat`), and Markdown rendering via `marked` with an HTML-escaping fallback.
- **Structured Error Handling**: Returns HTTP `400` JSON errors for empty submissions, unsupported MIME types, or files over 20 MB, and HTTP `500` JSON fallback errors if Gemini generation fails.

## 🧱 Architecture

The Express entrypoint (`server.js`) serves static assets from `public/` and routes `POST /api/chat` through Multer memory-storage validation (`src/middleware/upload.js`) before calling Google Gemini (`src/services/gemini.js`). Uploaded files stay in RAM as `Buffer` instances and are encoded to base64 `inlineData` per request without disk or database persistence.

```mermaid
flowchart LR
    UI["Browser UI (public/js/main.js)"] -->|"POST /api/chat (FormData)"| Router["Chat Route (src/routes/chat.js)"]
    Router -->|"Validate MIME & 20 MB limit"| Upload["Upload Middleware (src/middleware/upload.js)"]
    Upload -->|"Base64 inlineData + text"| Gemini["Gemini Service (src/services/gemini.js)"]
    Prompt["SYSTEM_PROMPT.md"] -->|"systemInstruction"| Gemini
    Gemini -->|"models.generateContent"| API["Google Gemini API"]
    API -->|"{ reply }"| UI
```

> [!IMPORTANT]
> Set a valid `GEMINI_API_KEY` in `.env` before sending requests. The Gemini client in `src/services/gemini.js` is initialized lazily and refreshes automatically if `GEMINI_API_KEY` changes at runtime.

> [!NOTE]
> `server.js` exports the Express `app` directly for serverless runtimes like Vercel and only calls `app.listen(PORT)` when executed as the main module (`node server.js`).

## 🛠️ Tech Stack

| Category | Technology | Role |
| :--- | :--- | :--- |
| **Runtime** | Node.js (CommonJS) | Backend JavaScript runtime (`"type": "commonjs"`) |
| **Web Framework** | Express (`^5.3.0`) | HTTP server, static file hosting, and `/api/chat` routing |
| **AI SDK** | `@google/genai` (`^2.28.0`) | Google Gemini multimodal `generateContent` integration |
| **File Upload** | Multer (`^2.4.0`) | `memoryStorage` multipart parsing, MIME filtering, and 20 MB cap |
| **Middleware & Env** | `cors` (`^2.8.6`), `dotenv` (`^18.0.7`) | Cross-origin headers and `.env` configuration loading |
| **Frontend** | HTML5, CSS3, ES Modules, `marked` (CDN) | Chat UI, FileReader preview, `fetch` FormData client, Markdown rendering |
| **Testing** | Vitest (`^5.1.2`), Supertest (`^7.3.2`), `jsdom` (`^31.2.0`), `@vitest/coverage-v8` (`^5.1.2`) | Backend route/service tests, DOM tests, and V8 code coverage |

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18+ recommended, matching `--watch` support and native `fetch` in tests)
- A **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/app/apikey)

### Installation & Local Run

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from `.env.example` and set your credentials:

```env
PORT=3000
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```

3. Start the development or production server and open `http://localhost:3000`:

```bash
npm run dev
```

## 📜 Scripts

```bash
# Start Express server
npm start

# Start Express server with file watch mode
npm run dev

# Run Vitest in watch mode
npm test

# Run the full test suite once
npm run test:run

# Run tests with V8 coverage report
npm run test:coverage
```

## 🔌 API

| Method & Path | Request | Success Response | Error Responses |
| :--- | :--- | :--- | :--- |
| `GET /` | None | `200 text/html` (`public/index.html`) | `404` / `500` if static entry missing |
| `POST /api/chat` | `multipart/form-data` with optional `message` and single `file` or `image` (`image/*`, `audio/*`, `application/pdf`, max 20 MB) | `200 application/json` (`{ "reply": "..." }`) | `400` empty payload, unsupported MIME, or `LIMIT_FILE_SIZE`; `500` Gemini/config error |

## 🧪 Testing

The test suite in `tests/` uses **Vitest** with **Supertest** (backend HTTP routes) and **jsdom** (frontend DOM, FileReader, and fetch controllers):

```bash
npm run test:run
```

Coverage includes `server.js`, `src/**/*.js`, and `public/js/**/*.js` via `vitest.config.mjs`.

## 📁 Project Structure

```text
.
├── .env.example
├── .gitignore
├── SYSTEM_PROMPT.md
├── package.json
├── server.js
├── vitest.config.mjs
├── public/
│   ├── index.html
│   ├── preview.webp
│   ├── style.css
│   └── js/
│       ├── main.js
│       ├── components/
│       │   ├── chatMessages.js
│       │   └── filePreview.js
│       ├── constants/
│       │   └── chat.js
│       ├── services/
│       │   └── chatApi.js
│       └── utils/
│           ├── attachment.js
│           └── markdown.js
├── src/
│   ├── constants/
│   │   └── chat.js
│   ├── middleware/
│   │   └── upload.js
│   ├── routes/
│   │   └── chat.js
│   └── services/
│       └── gemini.js
└── tests/
    ├── setup.js
    ├── backend/
    │   ├── chatRoute.test.js
    │   ├── gemini.test.js
    │   └── upload.test.js
    └── frontend/
        ├── attachment.test.js
        ├── chatApi.test.js
        ├── chatMessages.test.js
        ├── filePreview.test.js
        ├── main.test.js
        └── markdown.test.js
```
