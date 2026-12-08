# AskDoc Frontend

React + TypeScript frontend for AskDoc - a PDF Q&A application using RAG (Retrieval-Augmented Generation).

## Features

- 📄 **PDF Upload** - Drag & drop multiple PDFs with progress tracking
- 💬 **Chat Interface** - Ask questions about your documents
- 🔍 **Citations** - See exactly which pages answers come from
- 🌙 **Dark Mode** - Automatic system preference detection
- 📱 **Responsive** - Works on desktop and mobile
- ⚡ **Streaming Responses** - Real-time answer generation

## Tech Stack

- **React 18** + **TypeScript**
- **Vite** for fast development
- **Tailwind CSS** for styling
- **React Dropzone** for file uploads
- **Lucide React** for icons

## Getting Started

### Prerequisites

- Node.js 18+
- Backend API running (see API contract below)

### Installation

```bash
cd askdoc-frontend
npm install
```

### Configuration

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env`:
```
VITE_API_BASE=http://localhost:8000
VITE_DEMO_MODE=true
```

### Demo mode

`VITE_DEMO_MODE=true` runs the app with **no backend required** — uploads are stored in
`localStorage` and answers are streamed placeholders. This lets you test the whole UI
(landing page, promo cards, upload, context, chat) before the backend exists.

Set `VITE_DEMO_MODE=false` to talk to the real API at `VITE_API_BASE`.

> Demo answers are placeholders — they are **not** generated from your PDF's content.

### Development

```bash
npm run dev
```

Open http://localhost:5173

### Build

```bash
npm run build
```

## API Contract

The frontend expects the following backend endpoints:

### `POST /documents/upload`
Upload a PDF file (multipart/form-data)

**Response:**
```json
{
  "documentId": "uuid",
  "status": "processing" | "ready"
}
```

### `GET /documents`
List all documents

**Response:**
```json
[
  {
    "id": "uuid",
    "name": "document.pdf",
    "size": 1024000,
    "pageCount": 10,
    "uploadedAt": "2024-01-15T10:30:00Z",
    "status": "ready",
    "error": null
  }
]
```

### `DELETE /documents/:id`
Delete a document

### `POST /ask`
Ask a question (non-streaming)

**Request:**
```json
{
  "question": "What is the main topic?",
  "documentId": "uuid",
  "context": "These are my Python notes and I am preparing for my exam.",
  "conversationHistory": [...]
}
```

> `context` is the user's goal/intent collected right after upload (e.g. "I'm a student preparing for an exam using these notes"). Backends should feed it into the RAG system prompt to tailor answers.

**Response:**
```json
{
  "answer": "The main topic is...",
  "citations": [
    { "pageNumber": 1, "text": "Relevant excerpt..." }
  ],
  "confidence": 0.95
}
```

### `POST /ask/stream`
Ask a question (streaming - Server-Sent Events)

**Request:** Same as `/ask`

**Stream Events:**
```
data: {"type": "token", "content": "The"}

data: {"type": "token", "content": " main"}

data: {"type": "citations", "citations": [...]}

data: [DONE]
```

## Project Structure

```
src/
├── components/
│   ├── HomeScreen.tsx      # Landing: greeting, input, promo cards
│   ├── ChatInput.tsx       # Shared composer w/ the single upload (+) button
│   ├── ChatInterface.tsx   # ChatGPT-style conversation
│   ├── DocumentList.tsx    # Sidebar history (no upload button)
│   ├── ContextModal.tsx    # "What are you working on?" prompt
│   └── Markdown.tsx        # Lightweight markdown renderer
├── hooks/                  # Custom React hooks
├── types/
│   └── index.ts            # TypeScript types
├── utils/
│   ├── api.ts              # Picks demo vs real client
│   ├── realApi.ts          # HTTP client for the backend
│   └── mockApi.ts          # Offline demo client
├── App.tsx                 # Main app / view routing
├── main.tsx                # Entry point
└── index.css               # Global styles + Tailwind
```

## Backend Integration

This frontend is backend-agnostic. Compatible backends include:

- **FastAPI + LangChain** (Python)
- **Node.js + LangChain.js**
- **Any REST API** matching the contract above

See `src/utils/api.ts` for the complete API client implementation.