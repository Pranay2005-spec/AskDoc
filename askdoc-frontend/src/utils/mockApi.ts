import type {
  ApiClient,
  Citation,
  Document,
  QuestionRequest,
  QuestionResponse,
  UploadResponse,
} from '../types';

const STORAGE_KEY = 'askdoc_documents';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function loadDocs(): Document[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as Array<Record<string, unknown>>;
    return arr.map((d) => ({
      ...(d as unknown as Document),
      uploadedAt: new Date(d.uploadedAt as string),
    }));
  } catch {
    return [];
  }
}

function saveDocs(docs: Document[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
  } catch {
    // Storage may be full or unavailable — demo mode can continue in memory.
  }
}

function buildAnswer(request: QuestionRequest): string {
  const question = request.question.trim();
  const contextLine = request.context
    ? `You told me: *"${request.context}"* — so I've tailored this toward that goal.`
    : `Tip: add context (like "I'm preparing for an exam") for sharper answers.`;

  return [
    `Here's a demo answer to **"${question}"**.`,
    '',
    contextLine,
    '',
    '**With a real backend, AskDoc would:**',
    '- Retrieve the most relevant passages from your PDF',
    '- Send them to an LLM together with your context',
    '- Return a grounded answer with page citations',
    '',
    '> ⚠️ You are in offline **demo mode**. Connect a backend to get real answers from your actual document.',
  ].join('\n');
}

function buildCitations(request: QuestionRequest): Citation[] {
  return [
    {
      pageNumber: 1,
      text: `Demo citation for "${request.question}". In a real setup this would show the exact passage from your PDF.`,
    },
  ];
}

export const mockApi: ApiClient = {
  async uploadDocument(file: File, onProgress?: (progress: number) => void): Promise<UploadResponse> {
    for (let p = 15; p <= 100; p += 25) {
      onProgress?.(Math.min(p, 100));
      await sleep(120);
    }

    const id = crypto.randomUUID();
    const doc: Document = {
      id,
      name: file.name,
      size: file.size,
      uploadedAt: new Date(),
      status: 'ready',
    };

    const docs = loadDocs();
    docs.push(doc);
    saveDocs(docs);

    return { documentId: id, status: 'ready' };
  },

  async getDocuments(): Promise<Document[]> {
    await sleep(150);
    return loadDocs();
  },

  async deleteDocument(id: string): Promise<void> {
    await sleep(80);
    saveDocs(loadDocs().filter((d) => d.id !== id));
  },

  async askQuestion(request: QuestionRequest): Promise<QuestionResponse> {
    await sleep(400);
    return { answer: buildAnswer(request), citations: buildCitations(request) };
  },

  async askQuestionStream(
    request: QuestionRequest,
    onChunk: (chunk: string) => void,
    onComplete: (citations: Citation[]) => void
  ): Promise<void> {
    const answer = buildAnswer(request);
    const tokens = answer.split(/(\s+)/);

    for (const token of tokens) {
      if (!token) continue;
      onChunk(token);
      await sleep(12);
    }

    onComplete(buildCitations(request));
  },
};