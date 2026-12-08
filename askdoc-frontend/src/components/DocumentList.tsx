import type { Document } from '../types';

interface DocumentListProps {
  documents: Document[];
  selectedDocId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onNewChat: () => void;
}

export function DocumentList({
  documents,
  selectedDocId,
  onSelect,
  onDelete,
  onNewChat,
}: DocumentListProps) {
  return (
    <div className="flex h-full flex-col bg-gray-50 dark:bg-gray-950">
      <div className="p-3">
        <button
          onClick={onNewChat}
          className="flex w-full items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New chat
        </button>
      </div>

      <div className="px-4 pb-1 pt-2 text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
        Documents
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-3">
        {documents.length === 0 ? (
          <div className="px-3 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
            <svg className="mx-auto mb-3 h-10 w-10 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            No documents yet.
            <br />
            Upload one to get started.
          </div>
        ) : (
          <ul className="space-y-1">
            {documents.map((doc) => (
              <li key={doc.id}>
                <div
                  onClick={() => onSelect(doc.id)}
                  className={`group flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 transition-colors ${
                    selectedDocId === doc.id
                      ? 'bg-gray-200 dark:bg-gray-800'
                      : 'hover:bg-gray-200/60 dark:hover:bg-gray-800/60'
                  }`}
                >
                  <svg className="h-4 w-4 flex-shrink-0 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-gray-800 dark:text-gray-200">{doc.name}</p>
                    <p className="truncate text-xs text-gray-400 dark:text-gray-500">
                      {(doc.size / 1024 / 1024).toFixed(2)} MB
                      {doc.context ? ' · has context' : ''}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(doc.id);
                    }}
                    className="rounded p-1 text-gray-400 opacity-0 transition-all hover:bg-gray-200 hover:text-gray-900 group-hover:opacity-100 dark:hover:bg-gray-700 dark:hover:text-white"
                    aria-label="Delete document"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v12m-6 0h12a1 1 0 001-1V7a1 1 0 00-1-1H7a1 1 0 00-1 1v12a1 1 0 001 1z" />
                    </svg>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-gray-200 p-3 text-xs text-gray-400 dark:border-gray-800 dark:text-gray-500">
        {documents.length} document{documents.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
}