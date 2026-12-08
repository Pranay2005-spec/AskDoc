import { useState } from 'react';

interface ContextModalProps {
  documentName: string;
  initialContext?: string;
  onSubmit: (context: string) => void;
  onSkip: () => void;
}

const EXAMPLE_PROMPTS = [
  'These are my Python notes and I am preparing for my final exam.',
  'This is my syllabus and I want to prepare a study plan.',
  'This is a research paper and I want to understand the key findings.',
  'These are company guidelines and I need to follow the policy.',
];

export function ContextModal({ documentName, initialContext = '', onSubmit, onSkip }: ContextModalProps) {
  const [context, setContext] = useState(initialContext);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(context.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800">
              <svg className="w-6 h-6 text-gray-900 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">What are you working on?</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs">{documentName}</p>
            </div>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Tell AskDoc what you want to do with this document. This context helps me give you more focused, useful answers.
          </p>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6">
          <label htmlFor="context" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Your goal or context
          </label>
          <textarea
            id="context"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="e.g. These are my Python notes and I am preparing for my exam. Help me understand the key concepts and practice questions."
            rows={4}
            autoFocus
            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white focus:border-transparent resize-none"
          />

          {/* Example chips */}
          <div className="mt-3">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Try an example:</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_PROMPTS.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setContext(example)}
                  className="px-2.5 py-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-left"
                >
                  {example.length > 42 ? example.slice(0, 42) + '…' : example}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onSkip}
              className="px-4 py-2.5 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              Skip
            </button>
            <button
              type="submit"
              disabled={!context.trim()}
              className="px-5 py-2.5 text-sm font-medium bg-gray-900 text-white rounded-xl hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
            >
              Start chatting
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}