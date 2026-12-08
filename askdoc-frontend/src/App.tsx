import { useState, useEffect, useCallback, useRef } from 'react';
import { DocumentList } from './components/DocumentList';
import { ConversationView } from './components/ConversationView';
import { ContextModal } from './components/ContextModal';
import { api, isDemoMode } from './utils/api';
import type { Document } from './types';

function App() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Context modal
  const [showContextModal, setShowContextModal] = useState(false);
  const [contextDocId, setContextDocId] = useState<string | null>(null);
  const [contextInitial, setContextInitial] = useState('');

  // Cross-step hand-off
  const [pendingQuestion, setPendingQuestion] = useState<string | undefined>(undefined);
  const [pendingPreset, setPendingPreset] = useState('');

  // Mobile drawer
  const [showMobileDrawer, setShowMobileDrawer] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadDocuments = useCallback(async () => {
    try {
      const docs = await api.getDocuments();
      setDocuments(docs);
    } catch (err) {
      console.error('Failed to load documents:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  const openFilePicker = (preset = '') => {
    setPendingPreset(preset);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.type !== 'application/pdf') {
      alert('Only PDF files are supported');
      return;
    }

    const preset = pendingPreset;
    setPendingPreset('');
    setIsUploading(true);

    try {
      const { documentId, status } = await api.uploadDocument(file);
      const newDoc: Document = {
        id: documentId,
        name: file.name,
        size: file.size,
        uploadedAt: new Date(),
        status: status === 'ready' ? 'ready' : 'processing',
      };
      setDocuments((prev) => [...prev, newDoc]);
      // Stay put — ask for context first; selection happens when the modal closes.
      setContextDocId(documentId);
      setContextInitial(preset);
      setShowContextModal(true);
    } catch (err) {
      console.error('Upload failed:', err);
      alert('Failed to upload the document. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this document?')) return;
    try {
      await api.deleteDocument(id);
      setDocuments((prev) => prev.filter((doc) => doc.id !== id));
      if (selectedDocId === id) {
        setSelectedDocId(null);
      }
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete the document.');
    }
  };

  const handleContextSubmit = (context: string) => {
    if (!contextDocId) return;
    setDocuments((prev) =>
      prev.map((doc) => (doc.id === contextDocId ? { ...doc, context } : doc))
    );
    setSelectedDocId(contextDocId);
    setShowContextModal(false);
    setContextDocId(null);
  };

  const handleContextSkip = () => {
    if (contextDocId) setSelectedDocId(contextDocId);
    setShowContextModal(false);
    setContextDocId(null);
  };

  const handleEditContext = () => {
    if (!selectedDocId) return;
    const doc = documents.find((d) => d.id === selectedDocId);
    setContextDocId(selectedDocId);
    setContextInitial(doc?.context || '');
    setShowContextModal(true);
  };

  const handleNewChat = () => {
    setSelectedDocId(null);
    setPendingQuestion(undefined);
  };

  const handleSelectDoc = (id: string) => {
    setSelectedDocId(id);
    setPendingQuestion(undefined);
    setShowMobileDrawer(false);
  };

  const handleStartWithQuestion = (text: string) => {
    setPendingQuestion(text);
    openFilePicker();
  };

  const selectedDoc = documents.find((d) => d.id === selectedDocId);
  const contextDoc = documents.find((d) => d.id === contextDocId);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-900">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-gray-900 border-t-transparent dark:border-white" />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-white dark:bg-gray-900">
      {/* Hidden single file input — the only upload control in the app */}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Desktop sidebar */}
      <aside className="hidden w-64 flex-shrink-0 border-r border-gray-200 lg:block dark:border-gray-800">
        <DocumentList
          documents={documents}
          selectedDocId={selectedDocId}
          onSelect={handleSelectDoc}
          onDelete={handleDelete}
          onNewChat={handleNewChat}
        />
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowMobileDrawer(true)}
              className="-ml-2 rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden dark:text-gray-400 dark:hover:bg-gray-800"
              aria-label="Open documents"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <button onClick={handleNewChat} className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gray-900 text-sm font-bold text-white dark:bg-white dark:text-gray-900">
                A
              </span>
              <span className="text-base font-semibold text-gray-900 dark:text-white">AskDoc</span>
            </button>
            {isDemoMode && (
              <span className="ml-1 rounded-full bg-gray-200 px-2 py-0.5 text-[11px] font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                Demo
              </span>
            )}
          </div>
        </header>

        <main className="min-h-0 flex-1">
          <ConversationView
            key={selectedDocId ?? 'home'}
            document={selectedDoc ?? null}
            isUploading={isUploading}
            initialQuestion={pendingQuestion}
            onAttach={() => openFilePicker()}
            onCardSelect={(preset) => openFilePicker(preset)}
            onStartWithQuestion={handleStartWithQuestion}
            onEditContext={handleEditContext}
            onNewChat={handleNewChat}
            onInitialQuestionSent={() => setPendingQuestion(undefined)}
          />
        </main>
      </div>

      {/* Mobile drawer */}
      {showMobileDrawer && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setShowMobileDrawer(false)}
          aria-hidden="true"
        />
      )}
      <aside
        className="fixed inset-y-0 left-0 z-50 w-64 transform border-r border-gray-200 bg-gray-50 transition-transform duration-300 lg:hidden dark:border-gray-800 dark:bg-gray-950"
        style={{ transform: showMobileDrawer ? 'translateX(0)' : 'translateX(-100%)' }}
      >
        <DocumentList
          documents={documents}
          selectedDocId={selectedDocId}
          onSelect={handleSelectDoc}
          onDelete={handleDelete}
          onNewChat={() => {
            handleNewChat();
            setShowMobileDrawer(false);
          }}
        />
      </aside>

      {/* Context modal */}
      {showContextModal && contextDoc && (
        <ContextModal
          documentName={contextDoc.name}
          initialContext={contextInitial}
          onSubmit={handleContextSubmit}
          onSkip={handleContextSkip}
        />
      )}
    </div>
  );
}

export default App;