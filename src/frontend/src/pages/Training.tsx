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
  Eye,
  File,
  FileText,
  Plus,
  Presentation,
  Upload,
  Video,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { mockTrainingMaterials as initialMaterials } from "../data/mockData";
import type { TrainingCategory, TrainingMaterial } from "../types";

const categoryColors: Record<TrainingCategory, string> = {
  "Sales Skills": "bg-blue-100 text-blue-700",
  "Product Knowledge": "bg-purple-100 text-purple-700",
  Compliance: "bg-red-100 text-red-700",
  Onboarding: "bg-green-100 text-green-700",
  "Soft Skills": "bg-amber-100 text-amber-700",
};

const fileTypeIcons: Record<string, React.FC<{ className?: string }>> = {
  PDF: FileText,
  Video: Video,
  PPT: File,
  Other: File,
};

export default function Training() {
  const [materials, setMaterials] =
    useState<TrainingMaterial[]>(initialMaterials);
  const [categoryFilter, setCategoryFilter] = useState<
    TrainingCategory | "All"
  >("All");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [viewingItem, setViewingItem] = useState<TrainingMaterial | null>(null);
  const [uploadForm, setUploadForm] = useState({
    title: "",
    category: "Sales Skills" as TrainingCategory,
    description: "",
    file: null as File | null,
  });

  const filtered = materials.filter(
    (m) => categoryFilter === "All" || m.category === categoryFilter,
  );

  function handleUpload() {
    if (!uploadForm.title || !uploadForm.file) {
      toast.error("Title and file are required");
      return;
    }
    const ext = uploadForm.file.name.split(".").pop()?.toLowerCase() || "";
    const fileType: TrainingMaterial["fileType"] =
      ext === "pdf"
        ? "PDF"
        : ["mp4", "mov", "avi"].includes(ext)
          ? "Video"
          : ["ppt", "pptx"].includes(ext)
            ? "PPT"
            : "Other";

    const newMat: TrainingMaterial = {
      id: `t${Date.now()}`,
      title: uploadForm.title,
      category: uploadForm.category,
      description: uploadForm.description,
      uploadedAt: new Date().toISOString().slice(0, 10),
      fileType,
      fileName: uploadForm.file.name,
      uploadedBy: "Sarah Johnson",
    };
    setMaterials((prev) => [newMat, ...prev]);
    setUploadOpen(false);
    toast.success("Training material uploaded");
    setUploadForm({
      title: "",
      category: "Sales Skills",
      description: "",
      file: null,
    });
  }

  function simulateDownload(mat: TrainingMaterial) {
    const blob = new Blob([`Simulated content for ${mat.fileName}`], {
      type: "application/octet-stream",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = mat.fileName;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloading ${mat.fileName}`);
  }

  const CATEGORIES: TrainingCategory[] = [
    "Sales Skills",
    "Product Knowledge",
    "Compliance",
    "Onboarding",
    "Soft Skills",
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Training Deck</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {materials.length} training materials
          </p>
        </div>
        <Button
          onClick={() => setUploadOpen(true)}
          style={{ background: "oklch(var(--crm-blue))" }}
          className="text-white"
          data-ocid="training.upload_button"
        >
          <Upload className="mr-1.5 h-4 w-4" /> Upload Material
        </Button>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {(["All", ...CATEGORIES] as const).map((cat) => (
          <button
            type="button"
            key={cat}
            onClick={() => setCategoryFilter(cat as TrainingCategory | "All")}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
              categoryFilter === cat
                ? "text-white"
                : "bg-secondary text-muted-foreground hover:bg-accent"
            }`}
            style={
              categoryFilter === cat
                ? { background: "oklch(var(--crm-blue))" }
                : {}
            }
            data-ocid="training.filter.tab"
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div
          className="rounded-xl border bg-card p-12 text-center"
          data-ocid="training.empty_state"
        >
          <p className="text-sm text-muted-foreground">
            No training materials in this category
          </p>
        </div>
      ) : (
        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          data-ocid="training.list"
        >
          {filtered.map((mat, i) => {
            const Icon = fileTypeIcons[mat.fileType] || File;
            return (
              <div
                key={mat.id}
                className="rounded-xl border bg-card shadow-card overflow-hidden hover:shadow-card-md transition-shadow"
                data-ocid={`training.item.${i + 1}`}
              >
                {/* Card Preview Area */}
                <div
                  className="flex h-28 items-center justify-center"
                  style={{
                    background:
                      mat.fileType === "Video"
                        ? "linear-gradient(135deg, oklch(0.14 0.05 254), oklch(0.52 0.18 258))"
                        : mat.fileType === "PDF"
                          ? "linear-gradient(135deg, oklch(0.55 0.22 22), oklch(0.7 0.18 40))"
                          : "linear-gradient(135deg, oklch(0.52 0.18 258), oklch(0.65 0.16 290))",
                  }}
                >
                  <Icon className="h-10 w-10 text-white/80" />
                </div>
                <div className="p-4">
                  <div className="mb-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${categoryColors[mat.category]}`}
                    >
                      {mat.category}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold leading-snug mb-1 line-clamp-2">
                    {mat.title}
                  </h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                    {mat.description}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-3">
                    <span>{mat.uploadedBy.split(" ")[0]}</span>
                    <span>{mat.uploadedAt}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 text-xs h-8"
                      onClick={() => setViewingItem(mat)}
                      data-ocid={`training.view_button.${i + 1}`}
                    >
                      <Eye className="mr-1.5 h-3 w-3" /> View
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 text-xs h-8 text-white"
                      style={{ background: "oklch(var(--crm-blue))" }}
                      onClick={() => simulateDownload(mat)}
                      data-ocid={`training.download_button.${i + 1}`}
                    >
                      <Download className="mr-1.5 h-3 w-3" /> Download
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View Modal */}
      <Dialog
        open={!!viewingItem}
        onOpenChange={(o) => !o && setViewingItem(null)}
      >
        <DialogContent className="max-w-lg" data-ocid="training.view.dialog">
          {viewingItem && (
            <>
              <DialogHeader>
                <DialogTitle>{viewingItem.title}</DialogTitle>
              </DialogHeader>
              <div className="py-2 space-y-4">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${categoryColors[viewingItem.category]}`}
                  >
                    {viewingItem.category}
                  </span>
                  <span className="rounded-full bg-secondary px-2.5 py-1 text-xs">
                    {viewingItem.fileType}
                  </span>
                </div>
                {viewingItem.fileType === "Video" ? (
                  <div
                    className="rounded-xl flex items-center justify-center h-48"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.14 0.05 254), oklch(0.52 0.18 258))",
                    }}
                  >
                    <div className="text-center text-white">
                      <Video className="h-12 w-12 mx-auto mb-2 opacity-80" />
                      <p className="text-sm font-medium">
                        {viewingItem.fileName}
                      </p>
                      <p className="text-xs opacity-70">
                        Video preview not available in demo mode
                      </p>
                    </div>
                  </div>
                ) : (
                  <div
                    className="rounded-xl flex items-center justify-center h-48"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.55 0.22 22), oklch(0.7 0.18 40))",
                    }}
                  >
                    <div className="text-center text-white">
                      <FileText className="h-12 w-12 mx-auto mb-2 opacity-80" />
                      <p className="text-sm font-medium">
                        {viewingItem.fileName}
                      </p>
                      <p className="text-xs opacity-70">
                        Document preview not available in demo mode
                      </p>
                    </div>
                  </div>
                )}
                <p className="text-sm text-muted-foreground">
                  {viewingItem.description}
                </p>
                <p className="text-xs text-muted-foreground">
                  Uploaded by {viewingItem.uploadedBy} on{" "}
                  {viewingItem.uploadedAt}
                </p>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setViewingItem(null)}
                  data-ocid="training.view.close_button"
                >
                  Close
                </Button>
                <Button
                  onClick={() => {
                    simulateDownload(viewingItem);
                    setViewingItem(null);
                  }}
                  style={{ background: "oklch(var(--crm-blue))" }}
                  className="text-white"
                  data-ocid="training.view.download_button"
                >
                  <Download className="mr-1.5 h-4 w-4" /> Download
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Upload Modal */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent className="max-w-md" data-ocid="training.upload.dialog">
          <DialogHeader>
            <DialogTitle>Upload Training Material</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Title *</Label>
              <Input
                value={uploadForm.title}
                onChange={(e) =>
                  setUploadForm((f) => ({ ...f, title: e.target.value }))
                }
                className="h-9 text-sm"
                data-ocid="training.title.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Category</Label>
              <Select
                value={uploadForm.category}
                onValueChange={(v) =>
                  setUploadForm((f) => ({
                    ...f,
                    category: v as TrainingCategory,
                  }))
                }
              >
                <SelectTrigger
                  className="h-9 text-sm"
                  data-ocid="training.category.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c} className="text-sm">
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
                data-ocid="training.description.textarea"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">File *</Label>
              <label
                className="flex items-center gap-2 cursor-pointer rounded-lg border-2 border-dashed p-4 hover:bg-accent/50"
                data-ocid="training.file.dropzone"
              >
                <Upload className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {uploadForm.file
                    ? uploadForm.file.name
                    : "Click to select file"}
                </span>
                <input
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
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setUploadOpen(false)}
              data-ocid="training.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              style={{ background: "oklch(var(--crm-blue))" }}
              className="text-white"
              data-ocid="training.submit_button"
            >
              Upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
