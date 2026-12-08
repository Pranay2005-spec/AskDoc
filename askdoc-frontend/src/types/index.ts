export interface Document {
  id: string;
  name: string;
  size: number;
  pageCount?: number;
  uploadedAt: Date;
  status: 'uploading' | 'processing' | 'ready' | 'error';
  error?: string;
  context?: string;  // User's intent/context for this document
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  citations?: Citation[];
  documentId?: string;
}

export interface Citation {
  pageNumber: number;
  text: string;
  bbox?: { x: number; y: number; width: number; height: number };
}

export interface QuestionRequest {
  question: string;
  documentId: string;
  context?: string;  // User's intent/context
  conversationHistory?: ChatMessage[];
}

export interface QuestionResponse {
  answer: string;
  citations: Citation[];
  confidence?: number;
}

export interface UploadResponse {
  documentId: string;
  status: 'processing' | 'ready';
}

export interface ApiEndpoints {
  upload: string;
  ask: string;
  documents: string;
  deleteDocument: (id: string) => string;
}

export interface ApiClient {
  uploadDocument(file: File, onProgress?: (progress: number) => void): Promise<UploadResponse>;
  getDocuments(): Promise<Document[]>;
  deleteDocument(id: string): Promise<void>;
  askQuestion(request: QuestionRequest): Promise<QuestionResponse>;
  askQuestionStream(
    request: QuestionRequest,
    onChunk: (chunk: string) => void,
    onComplete: (citations: Citation[]) => void
  ): Promise<void>;
}