import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Download,
  File,
  FileSpreadsheet,
  FileText,
  Mic,
  Search,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { useDocuments } from "../context/DocumentsContext";
import type { DocumentType } from "../types";

const typeIcons: Record<DocumentType, React.FC<{ className?: string }>> = {
  Excel: FileSpreadsheet,
  PDF: FileText,
  Recording: Mic,
  Video: Video,
  Word: FileText,
  Other: File,
};

const typeColors: Record<DocumentType, string> = {
  Excel: "bg-green-100 text-green-700",
  PDF: "bg-red-100 text-red-700",
  Recording: "bg-purple-100 text-purple-700",
  Video: "bg-blue-100 text-blue-700",
  Word: "bg-indigo-100 text-indigo-700",
  Other: "bg-gray-100 text-gray-600",
};

export default function Documents() {
  const { docs, addDoc, removeDoc } = useDocuments();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<DocumentType | "All">("All");
  const [linkedFilter, setLinkedFilter] = useState<"All" | "Contact" | "Lead">(
    "All",
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [uploadForm, setUploadForm] = useState({
    file: null as File | null,
    linkedTo: "",
    linkedType: "Contact" as "Contact" | "Lead",
    description: "",
  });

  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = docs.filter((d) => {
    const matchSearch =
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.linkedTo.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "All" || d.type === typeFilter;
    const matchLinked = linkedFilter === "All" || d.linkedType === linkedFilter;
    return matchSearch && matchType && matchLinked;
  });

  function detectType(fileName: string): DocumentType {
    const ext = fileName.split(".").pop()?.toLowerCase() || "";
    if (["xlsx", "xls", "csv"].includes(ext)) return "Excel";
    if (ext === "pdf") return "PDF";
    if (["mp3", "wav", "m4a"].includes(ext)) return "Recording";
    if (["mp4", "mov", "avi"].includes(ext)) return "Video";
    if (["doc", "docx"].includes(ext)) return "Word";
    return "Other";
  }

  function handleUpload() {
    if (!uploadForm.file) {
      toast.error("Please select a file");
      return;
    }
    if (!uploadForm.linkedTo) {
      toast.error("Please specify who this document is linked to");
      return;
    }
    addDoc({
      id: `doc${Date.now()}`,
      name: uploadForm.file.name,
      type: detectType(uploadForm.file.name),
      linkedTo: uploadForm.linkedTo,
      linkedType: uploadForm.linkedType,
      uploadedBy: "Sarah Johnson",
      uploadedAt: new Date().toISOString().slice(0, 10),
      size: `${(uploadForm.file.size / 1024).toFixed(0)} KB`,
      description: uploadForm.description,
    });
    setModalOpen(false);
    toast.success("Document uploaded");
    setUploadForm({
      file: null,
      linkedTo: "",
      linkedType: "Contact",
      description: "",
    });
    if (fileRef.current) fileRef.current.value = "";
  }

  function handleDownload(doc: { id: string; name: string }) {
    const blob = new Blob([`Simulated content for ${doc.name}`], {
      type: "application/octet-stream",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = doc.name;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloading ${doc.name}`);
  }

  function handleDelete(id: string) {
    removeDoc(id);
    setDeleteId(null);
    toast.success("Document deleted");
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Documents</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {docs.length} files stored
          </p>
        </div>
        <Button
          onClick={() => setModalOpen(true)}
          style={{ background: "oklch(var(--crm-blue))" }}
          className="text-white"
          data-ocid="documents.upload_button"
        >
          <Upload className="mr-1.5 h-4 w-4" /> Upload Document
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search documents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-9 text-sm"
            data-ocid="documents.search_input"
          />
        </div>
        <Select
          value={typeFilter}
          onValueChange={(v) => setTypeFilter(v as DocumentType | "All")}
        >
          <SelectTrigger
            className="h-9 w-36 text-xs"
            data-ocid="documents.type.select"
          >
            <SelectValue placeholder="File Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All" className="text-xs">
              All Types
            </SelectItem>
            {(
              ["Excel", "PDF", "Recording", "Video", "Word", "Other"] as const
            ).map((t) => (
              <SelectItem key={t} value={t} className="text-xs">
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={linkedFilter}
          onValueChange={(v) =>
            setLinkedFilter(v as "All" | "Contact" | "Lead")
          }
        >
          <SelectTrigger
            className="h-9 w-36 text-xs"
            data-ocid="documents.linked.select"
          >
            <SelectValue placeholder="Linked To" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All" className="text-xs">
              All
            </SelectItem>
            <SelectItem value="Contact" className="text-xs">
              Contacts
            </SelectItem>
            <SelectItem value="Lead" className="text-xs">
              Leads
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div
        className="rounded-xl border bg-card shadow-card overflow-hidden"
        data-ocid="documents.table"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr
                className="border-b"
                style={{ background: "oklch(0.97 0.005 234)" }}
              >
                {[
                  "File Name",
                  "Type",
                  "Linked To",
                  "Uploaded By",
                  "Date",
                  "Size",
                  "Actions",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left font-semibold text-muted-foreground whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-sm text-muted-foreground"
                    data-ocid="documents.empty_state"
                  >
                    No documents found
                  </td>
                </tr>
              ) : (
                filtered.map((doc, i) => {
                  const Icon = typeIcons[doc.type] || File;
                  return (
                    <tr
                      key={doc.id}
                      className="hover:bg-accent/30 transition-colors"
                      data-ocid={`documents.item.${i + 1}`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                          <span className="font-medium max-w-[200px] truncate">
                            {doc.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${typeColors[doc.type]}`}
                        >
                          {doc.type}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{doc.linkedTo}</p>
                        <p className="text-muted-foreground">
                          {doc.linkedType}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                        {doc.uploadedBy.split(" ")[0]}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                        {doc.uploadedAt}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {doc.size}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDownload(doc)}
                            className="flex h-7 w-7 items-center justify-center rounded hover:bg-blue-50 transition-colors"
                            title="Download"
                            data-ocid={`documents.download_button.${i + 1}`}
                          >
                            <Download className="h-3.5 w-3.5 text-muted-foreground" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteId(doc.id)}
                            className="flex h-7 w-7 items-center justify-center rounded hover:bg-red-50 transition-colors"
                            title="Delete"
                            data-ocid={`documents.delete_button.${i + 1}`}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upload Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md" data-ocid="documents.upload.dialog">
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Select File *</Label>
              <label
                className="flex flex-col items-center justify-center gap-2 cursor-pointer rounded-xl border-2 border-dashed p-6 hover:bg-accent/50 transition-colors text-center"
                data-ocid="documents.file.dropzone"
              >
                <Upload className="h-8 w-8 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">
                    {uploadForm.file
                      ? uploadForm.file.name
                      : "Click to browse files"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Excel, PDF, Word, Audio, Video
                  </p>
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  className="hidden"
                  onChange={(e) =>
                    setUploadForm((f) => ({
                      ...f,
                      file: e.target.files?.[0] || null,
                    }))
                  }
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Linked To *</Label>
                <Input
                  value={uploadForm.linkedTo}
                  onChange={(e) =>
                    setUploadForm((f) => ({ ...f, linkedTo: e.target.value }))
                  }
                  placeholder="Contact/Lead name"
                  className="h-9 text-sm"
                  data-ocid="documents.linkedto.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Link Type</Label>
                <Select
                  value={uploadForm.linkedType}
                  onValueChange={(v) =>
                    setUploadForm((f) => ({
                      ...f,
                      linkedType: v as "Contact" | "Lead",
                    }))
                  }
                >
                  <SelectTrigger
                    className="h-9 text-sm"
                    data-ocid="documents.linktype.select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Contact" className="text-sm">
                      Contact
                    </SelectItem>
                    <SelectItem value="Lead" className="text-sm">
                      Lead
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Description</Label>
              <Textarea
                value={uploadForm.description}
                onChange={(e) =>
                  setUploadForm((f) => ({ ...f, description: e.target.value }))
                }
                className="text-sm resize-none"
                rows={3}
                data-ocid="documents.description.textarea"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
              data-ocid="documents.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              style={{ background: "oklch(var(--crm-blue))" }}
              className="text-white"
              data-ocid="documents.submit_button"
            >
              Upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm" data-ocid="documents.delete.dialog">
          <DialogHeader>
            <DialogTitle>Delete Document</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete this document?
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteId(null)}
              data-ocid="documents.delete.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteId && handleDelete(deleteId)}
              data-ocid="documents.delete.confirm_button"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
