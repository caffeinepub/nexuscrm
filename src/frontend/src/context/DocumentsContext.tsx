import { type ReactNode, createContext, useContext, useState } from "react";
import { mockDocuments } from "../data/mockData";
import type { Document } from "../types";

interface DocumentsContextValue {
  docs: Document[];
  addDoc: (doc: Document) => void;
  removeDoc: (id: string) => void;
}

const DocumentsContext = createContext<DocumentsContextValue | null>(null);

export function DocumentsProvider({ children }: { children: ReactNode }) {
  const [docs, setDocs] = useState<Document[]>(mockDocuments);

  function addDoc(doc: Document) {
    setDocs((prev) => [doc, ...prev]);
  }

  function removeDoc(id: string) {
    setDocs((prev) => prev.filter((d) => d.id !== id));
  }

  return (
    <DocumentsContext.Provider value={{ docs, addDoc, removeDoc }}>
      {children}
    </DocumentsContext.Provider>
  );
}

export function useDocuments() {
  const ctx = useContext(DocumentsContext);
  if (!ctx)
    throw new Error("useDocuments must be used within DocumentsProvider");
  return ctx;
}
