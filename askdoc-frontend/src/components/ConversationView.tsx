import { useState, useRef, useEffect, useCallback } from 'react';
import type { ChatMessage, Citation, Document } from '../types';
import { api } from '../utils/api';
import { Markdown } from './Markdown';
import { ChatInput } from './ChatInput';

interface ConversationViewProps {
  document: Document | null;
  isUploading: boolean;
  initialQuestion?: string;
  onAttach: () => void;
  onCardSelect: (preset: string) => void;
  onStartWithQuestion: (text: string) => void;
  onEditContext: () => void;
  onNewChat: () => void;
  onInitialQuestionSent?: () => void;
}

interface PromoCard {
  id: string;
  title: string;
  description: string;
  preset: string;
  icon: React.ReactNode;
}

const CARDS: PromoCard[] = [
  {
    id: 'student',
    title: 'Student notes',
    description: 'Upload your notes or syllabus and get clear answers, summaries, and practice questions.',
    preset: 'I am a student studying these notes and preparing for an exam. Help me understand the key concepts and quiz me.',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
      </svg>
    ),
  },
  {
    id: 'medical',
    title: 'Medical reports',
    description: 'Upload a lab report or medical document and ask questions about what it means.',
    preset: 'I want to understand my medical report in simple, plain language.',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
  },
  {
    id: 'book',
    title: 'Books',
    description: 'Upload a book and ask about chapters, themes, or specific passages.',
    preset: 'I am reading this book and want to understand its key ideas, themes, and important passages.',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
  },
];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function ContextChip({ context, onEdit }: { context: string; onEdit: () => void }) {
  return (
    <div className="flex w-full items-start gap-2 rounded-lg bg-gray-100 px-3 py-2 dark:bg-gray-800">
      <svg className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <p className="min-w-0 flex-1 text-xs text-gray-700 dark:text-gray-300">{context}</p>
      <button
        onClick={onEdit}
        className="flex-shrink-0 text-xs font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
      >
        Edit
      </button>
    </div>
  );
}

export function ConversationView({
  document,
  isUploading,
  initialQuestion,
  onAttach,
  onCardSelect,
  onStartWithQuestion,
  onEditContext,
  onNewChat,
  onInitialQuestionSent,
}: ConversationViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<ChatMessage[]>([]);
  const sentInitialRef = useRef(false);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isStreaming, scrollToBottom]);

  const sendQuestion = useCallback(
    async (question: string) => {
      if (!question || !document || isLoading) return;

      const userMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'user',
        content: question,
        timestamp: new Date(),
        documentId: document.id,
      };
      const assistantId = crypto.randomUUID();
      const history = messagesRef.current;

      setMessages((prev) => [
        ...prev,
        userMessage,
        { id: assistantId, role: 'assistant', content: '', timestamp: new Date() },
      ]);
      setIsLoading(true);
      setIsStreaming(true);

      try {
        let fullAnswer = '';
        let citations: Citation[] = [];

        await api.askQuestionStream(
          {
            question,
            documentId: document.id,
            context: document.context || undefined,
            conversationHistory: history,
          },
          (chunk) => {
            fullAnswer += chunk;
            setMessages((prev) =>
              prev.map((msg) => (msg.id === assistantId ? { ...msg, content: fullAnswer } : msg))
            );
          },
          (cits) => {
            citations = cits;
          }
        );

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId ? { ...msg, content: fullAnswer, citations } : msg
          )
        );
      } catch (err) {
        console.error(err);
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId
              ? { ...msg, content: 'Sorry, something went wrong. Please try again.' }
              : msg
          )
        );
      } finally {
        setIsLoading(false);
        setIsStreaming(false);
      }
    },
    [document, isLoading]
  );

  // Auto-send a question carried over from the home input
  useEffect(() => {
    if (initialQuestion && document && !sentInitialRef.current) {
      sentInitialRef.current = true;
      void sendQuestion(initialQuestion);
      onInitialQuestionSent?.();
    }
  }, [initialQuestion, document, sendQuestion, onInitialQuestionSent]);

  const handleSubmit = () => {
    const text = input.trim();
    if (!text) {
      onAttach();
      return;
    }
    if (!document) {
      setInput('');
      onStartWithQuestion(text);
      return;
    }
    if (isLoading) return;
    setInput('');
    void sendQuestion(text);
  };

  const isEmpty = messages.length === 0;

  // ---------- Empty (home) state: greeting + input + promo cards ----------
  if (isEmpty) {
    return (
      <div className="flex h-full flex-col overflow-y-auto bg-white dark:bg-gray-900">
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-10">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl dark:text-white">
              {document ? 'Ready when you are' : getGreeting()}
            </h1>
            <p className="mt-2 text-gray-500 dark:text-gray-400">
              {document
                ? 'Ask anything about this document.'
                : 'What would you like to understand today?'}
            </p>
          </div>

          <div className="mx-auto w-full max-w-2xl">
            {document?.context && (
              <div className="mb-2">
                <ContextChip context={document.context} onEdit={onEditContext} />
              </div>
            )}
            <ChatInput
              value={input}
              onChange={setInput}
              onSubmit={handleSubmit}
              onAttach={onAttach}
              placeholder={
                document
                  ? 'Ask a question about this document…'
                  : 'Ask anything about your PDF — or upload one to start…'
              }
              isUploading={isUploading}
              autoFocus
            />
            <p className="mt-2 text-center text-xs text-gray-400 dark:text-gray-500">
              Upload a PDF, then ask questions and get answers with page citations.
            </p>
          </div>

          {/* Promo cards — hidden automatically once a question is asked */}
          <div className="mt-10">
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
              Get started with
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              {CARDS.map((card) => (
                <button
                  key={card.id}
                  onClick={() => onCardSelect(card.preset)}
                  className="group rounded-2xl border border-gray-200 bg-white p-4 text-left transition-all hover:border-gray-300 hover:shadow-md dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-600"
                >
                  <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-900 dark:bg-gray-700 dark:text-white">
                    {card.icon}
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{card.title}</h3>
                  <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
                    {card.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Active conversation: messages + bottom composer ----------
  return (
    <div className="flex h-full flex-col bg-white dark:bg-gray-900">
      <div className="border-b border-gray-200 dark:border-gray-800">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <svg className="h-5 w-5 flex-shrink-0 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span className="truncate text-sm font-medium text-gray-900 dark:text-white">
              {document?.name}
            </span>
          </div>
          <button
            onClick={onNewChat}
            className="flex-shrink-0 rounded-lg px-3 py-1.5 text-sm text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
          >
            New chat
          </button>
        </div>
        <div className="mx-auto max-w-3xl px-4 pb-3">
          {document?.context ? (
            <ContextChip context={document.context} onEdit={onEditContext} />
          ) : (
            <button
              onClick={onEditContext}
              className="text-xs font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
            >
              + Add context to get better answers
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-6">
          <div className="space-y-6">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
                  {message.role === 'assistant' ? (
                    <div className="flex gap-3">
                      <div className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-gray-900 text-xs font-semibold text-white dark:bg-white dark:text-gray-900">
                        A
                      </div>
                      <div className="min-w-0 flex-1">
                        {message.content === '' ? (
                          <div className="flex items-center gap-1 py-2 text-gray-400">
                            <span className="animate-bounce">●</span>
                            <span className="animate-bounce" style={{ animationDelay: '0.1s' }}>●</span>
                            <span className="animate-bounce" style={{ animationDelay: '0.2s' }}>●</span>
                          </div>
                        ) : (
                          <div className="text-gray-800 dark:text-gray-100">
                            <Markdown content={message.content} />
                          </div>
                        )}
                        {message.citations && message.citations.length > 0 && (
                          <div className="mt-3">
                            <p className="mb-1 text-xs font-medium text-gray-400 dark:text-gray-500">Sources</p>
                            <div className="space-y-1">
                              {message.citations.map((citation, idx) => (
                                <details key={idx} className="group">
                                  <summary className="flex cursor-pointer items-center gap-1 text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                                    <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    Page {citation.pageNumber}
                                  </summary>
                                  <div className="ml-4 mt-1 whitespace-pre-wrap border-l border-gray-300 pl-2 text-xs text-gray-600 dark:border-gray-600 dark:text-gray-400">
                                    {citation.text.slice(0, 300)}
                                    {citation.text.length > 300 ? '…' : ''}
                                  </div>
                                </details>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl rounded-br-md bg-gray-100 px-4 py-2.5 text-gray-900 dark:bg-gray-800 dark:text-white">
                      <p className="whitespace-pre-wrap text-[15px] leading-6">{message.content}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>

      <div className="border-t border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto max-w-3xl">
          <ChatInput
            value={input}
            onChange={setInput}
            onSubmit={handleSubmit}
            onAttach={onAttach}
            placeholder="Ask a question about this document…"
            disabled={isLoading}
            isUploading={isUploading}
          />
          <p className="mt-2 text-center text-xs text-gray-400 dark:text-gray-500">
            AskDoc can make mistakes. Verify important information.
          </p>
        </div>
      </div>
    </div>
  );
}