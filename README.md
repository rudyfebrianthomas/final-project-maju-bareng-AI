# Tech Career Buddy

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=for-the-badge&logo=express&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

A multimodal Indonesian IT career mentor chatbot powered by Express 5 and the Google Gemini API. It accepts text questions alongside PDF resumes, images, and audio recordings, processing attachments transiently in memory with zero database storage.

🔗 **Live Demo:** [final-project-maju-bareng-ai.vercel.app](https://final-project-maju-bareng-ai.vercel.app/)

![Tech Career Buddy Preview](public/preview.webp)

## ✨ Features

- **IT Career Consultation Chat**: Interactive chat interface (`public/index.html`) supporting `Enter` to submit, `Shift+Enter` for multiline input, auto-expanding textarea up to `140px`, Markdown rendering via `marked` (with an HTML-escaped inline fallback), loading indicators, and one-click `Reset Chat`.
- **Multimodal Attachments**: Attach images (`image/*`), PDF documents (`application/pdf`), or audio files (`audio/*`) up to `20 MB` via `#fileInput`, with instant thumbnail or badge previews (`#filePreview`) and cancellation (`#cancelFileBtn`) before sending.
- **Validation & Error Feedback**: Client-side MIME type filtering paired with server-side Multer validation returning structured JSON `400` errors for empty payloads, unsupported file types, or oversized files, plus inline error states in the chat thread.
- **Domain-Scoped AI Persona**: Uses `SYSTEM_PROMPT.md` as Gemini's `systemInstruction` to answer in casual Indonesian as a tech career mentor, decline non-IT topics, and supply MIME-specific default prompts when files are uploaded without accompanying text.

## 🧱 Architecture

The browser sends `multipart/form-data` payloads to `POST /api/chat`. Express validates uploads in memory via `multer.memoryStorage()`, converts uploaded buffers to Base64 `inlineData` parts, and calls `@google/genai` with `SYSTEM_PROMPT.md`. `server.js` runs an HTTP listener locally when executed directly and exports the Express `app` for Vercel Functions.

```mermaid
flowchart LR
  U["Browser UI (public/js/main.js)"] -->|"POST /api/chat (FormData)"| R["Express Router (src/routes/chat.js)"]
  R -->|"Memory Upload <= 20 MB"| M["Multer Middleware (src/middleware/upload.js)"]
  M -->|"Buffer + Text"| G["Gemini Service (src/services/gemini.js)"]
  P["SYSTEM_PROMPT.md"] -->|"systemInstruction"| G
  G -->|"generateContent"| API["Google Gemini API"]
  API -->|"JSON { reply }"| U

  style U fill:#2563eb,color:#ffffff,stroke:#1e3a8a
  style R fill:#0f172a,color:#ffffff,stroke:#334155
  style M fill:#475569,color:#ffffff,stroke:#1e293b
  style G fill:#1d4ed8,color:#ffffff,stroke:#1e40af
  style API fill:#4285F4,color:#ffffff,stroke:#1a73e8
```

> [!NOTE]
> All chat messages and uploaded files are processed statelessly in memory per request. Nothing is persisted to disk or a database, and resetting the chat clears only the browser DOM.

> [!IMPORTANT]
> A valid `GEMINI_API_KEY` environment variable is required at runtime for `POST /api/chat` requests to reach the Gemini API.

## 🛠️ Tech Stack

| Category | Technology | Role |
| --- | --- | --- |
| Backend | Node.js, Express (`^5.3.0`) | Static file serving and `POST /api/chat` API |
| AI SDK | `@google/genai` (`^2.28.0`) | Multimodal content generation (`gemini-2.5-flash` default) |
| Middleware | `multer` (`^2.4.0`), `cors` (`^2.8.6`), `dotenv` (`^18.0.7`) | In-memory multipart uploads, CORS headers, env loading |
| Frontend | Vanilla HTML5, CSS3, ES Modules | Zero-build browser UI and DOM state controllers |
| Markdown | `marked` (jsDelivr CDN) | Client-side GFM Markdown rendering in bot replies |
| Testing | Vitest (`^5.1.2`), Supertest (`^7.3.2`), jsdom (`^31.2.0`), `@vitest/coverage-v8` (`^5.1.2`) | Unit, API integration, and browser DOM test suite |

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18+ or v24 recommended for native `--watch` support)
- **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/app/apikey)

### Installation

```bash
git clone https://github.com/rudyfebrianthomas/final-project-maju-bareng-AI.git
cd final-project-maju-bareng-AI
npm install
```

### Environment Variables

Create a `.env` file based on `.env.example`:

```bash
PORT=3000
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```

### Run Locally

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

## 📜 Scripts

```bash
npm start          # Start Express server with Node.js (node server.js)
npm run dev        # Start Express server with file watching (node --watch server.js)
npm test           # Run Vitest in interactive watch mode
npm run test:run   # Run the full test suite once
npm run test:coverage # Run tests and generate V8 coverage reports in coverage/
```

## 🔌 API

| Method | Endpoint | Request Body | Success Response | Error Responses |
| --- | --- | --- | --- | --- |
| `GET` | `/` | None | `200 OK` (`public/index.html`) | |
| `POST` | `/api/chat` | `multipart/form-data` (`message`, optional `file` or `image`) or JSON `{ "message": "..." }` | `200 OK` `{ "reply": "..." }` | `400 Bad Request` (`emptyMessage`, `unsupportedFile`, `fileTooLarge`), `500 Internal Server Error` |

## 🧪 Testing

Tests live in `tests/` and run with Vitest across two environments:

- **Backend (`node` environment)**: Validates MIME filters (`tests/backend/upload.test.js`), Gemini prompt assembly and model configuration (`tests/backend/gemini.test.js`), and Express HTTP/Multer routes via Supertest (`tests/backend/chatRoute.test.js`).
- **Frontend (`jsdom` environment)**: Validates Markdown formatting (`tests/frontend/markdown.test.js`), API client error handling (`tests/frontend/chatApi.test.js`), attachment previews (`tests/frontend/filePreview.test.js`), chat message rendering (`tests/frontend/chatMessages.test.js`), and full DOM form interactions (`tests/frontend/main.test.js`).

## 📁 Project Structure

```text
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
│   ├── constants/
│   │   └── chat.js
│   ├── middleware/
│   │   └── upload.js
│   ├── routes/
│   │   └── chat.js
│   └── services/
│       └── gemini.js
├── tests/
│   ├── backend/
│   │   ├── chatRoute.test.js
│   │   ├── gemini.test.js
│   │   └── upload.test.js
│   ├── frontend/
│   │   ├── chatApi.test.js
│   │   ├── chatMessages.test.js
│   │   ├── filePreview.test.js
│   │   ├── main.test.js
│   │   └── markdown.test.js
│   └── setup.js
├── .env.example
├── .gitignore
├── package.json
├── server.js
├── SYSTEM_PROMPT.md
├── UI.pdf
└── vitest.config.mjs
```
