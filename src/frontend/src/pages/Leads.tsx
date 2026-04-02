import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Mail,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { useDocuments } from "../context/DocumentsContext";
import { mockLeads as initialLeads } from "../data/mockData";
import type { Lead, LeadSource, LeadStatus } from "../types";
import {
  downloadCSV,
  leadsTemplateCsv,
  leadsToCSV,
  parseCSV,
  parseExcel,
  rowsToLeads,
} from "../utils/csvUtils";

const statusColors: Record<LeadStatus, string> = {
  New: "bg-blue-100 text-blue-700 border-blue-200",
  Qualifying: "bg-amber-100 text-amber-700 border-amber-200",
  Contacted: "bg-green-100 text-green-700 border-green-200",
  Converted: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Lost: "bg-red-100 text-red-700 border-red-200",
};

const ITEMS_PER_PAGE = 10;

const emptyLead: Omit<Lead, "id" | "createdAt"> = {
  name: "",
  phone: "",
  email: "",
  company: "",
  source: "Web",
  status: "New",
  owner: "Emily Rodriguez",
  notes: "",
};

export default function Leads() {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "All">("All");
  const [sourceFilter, setSourceFilter] = useState<LeadSource | "All">("All");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [form, setForm] = useState<Omit<Lead, "id" | "createdAt">>(emptyLead);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  const importInputRef = useRef<HTMLInputElement>(null);

  const { docs: allDocs } = useDocuments();
  const leadDocs = selectedLead
    ? allDocs.filter(
        (d) => d.linkedType === "Lead" && d.linkedTo === selectedLead.name,
      )
    : [];

  const filtered = leads.filter((l) => {
    const matchSearch =
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.company.toLowerCase().includes(search.toLowerCase()) ||
      l.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || l.status === statusFilter;
    const matchSource = sourceFilter === "All" || l.source === sourceFilter;
    return matchSearch && matchStatus && matchSource;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );

  function openAdd() {
    setEditingLead(null);
    setForm(emptyLead);
    setModalOpen(true);
  }

  function openEdit(lead: Lead) {
    setEditingLead(lead);
    setForm({
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      company: lead.company,
      source: lead.source,
      status: lead.status,
      owner: lead.owner,
      notes: lead.notes,
    });
    setModalOpen(true);
  }

  function handleSave() {
    if (!form.name || !form.phone || !form.email) {
      toast.error("Name, phone, and email are required");
      return;
    }
    if (editingLead) {
      setLeads((prev) =>
        prev.map((l) => (l.id === editingLead.id ? { ...l, ...form } : l)),
      );
      toast.success("Lead updated");
    } else {
      const newLead: Lead = {
        id: `l${Date.now()}`,
        ...form,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setLeads((prev) => [newLead, ...prev]);
      toast.success("Lead added");
    }
    setModalOpen(false);
  }

  function handleDelete(id: string) {
    setLeads((prev) => prev.filter((l) => l.id !== id));
    setDeleteId(null);
    toast.success("Lead deleted");
  }

  function handleExport() {
    const csv = leadsToCSV(leads);
    const date = new Date().toISOString().slice(0, 10);
    downloadCSV(csv, `leads_export_${date}.csv`);
    toast.success(`Exported ${leads.length} leads`);
  }

  function handleDownloadTemplate() {
    downloadCSV(leadsTemplateCsv(), "leads_template.csv");
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!importInputRef.current) return;
    importInputRef.current.value = "";
    if (!file) return;

    const isExcel = /\.(xlsx|xls)$/i.test(file.name);
    const isCSV = /\.csv$/i.test(file.name);

    if (!isExcel && !isCSV) {
      toast.error("Please upload a .csv or .xlsx/.xls file");
      return;
    }

    if (isExcel) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const rows = parseExcel(ev.target!.result as ArrayBuffer);
          const imported = rowsToLeads(rows);
          if (imported.length === 0) {
            toast.error(
              "No valid rows found. Check that your file has a 'name' column.",
            );
            return;
          }
          setLeads((prev) => [...imported, ...prev]);
          toast.success(
            `Imported ${imported.length} lead${imported.length !== 1 ? "s" : ""}`,
          );
        } catch {
          toast.error(
            "Failed to parse Excel file. Try exporting as CSV instead.",
          );
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const rows = parseCSV(ev.target!.result as string);
          const imported = rowsToLeads(rows);
          if (imported.length === 0) {
            toast.error(
              "No valid rows found. Check that your CSV has a 'name' column.",
            );
            return;
          }
          setLeads((prev) => [...imported, ...prev]);
          toast.success(
            `Imported ${imported.length} lead${imported.length !== 1 ? "s" : ""}`,
          );
        } catch {
          toast.error("Failed to parse CSV file.");
        }
      };
      reader.readAsText(file);
    }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Leads</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {leads.length} total leads
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Hidden file input */}
          <input
            ref={importInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={handleImportFile}
          />
          <Button
            variant="outline"
            size="sm"
            className="h-9 text-xs gap-1.5"
            onClick={handleDownloadTemplate}
            title="Download CSV template"
          >
            <FileText className="h-3.5 w-3.5" /> Template
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-9 text-xs gap-1.5"
            onClick={() => importInputRef.current?.click()}
            data-ocid="leads.import_button"
          >
            <Upload className="h-3.5 w-3.5" /> Import
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-9 text-xs gap-1.5"
            onClick={handleExport}
            data-ocid="leads.export_button"
          >
            <Download className="h-3.5 w-3.5" /> Export
          </Button>
          <Button
            onClick={openAdd}
            style={{ background: "oklch(var(--crm-blue))" }}
            className="text-white h-9 text-xs"
            data-ocid="leads.add_button"
          >
            <Plus className="mr-1.5 h-4 w-4" /> Add Lead
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search leads..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-8 h-9 text-sm"
            data-ocid="leads.search_input"
          />
        </div>
        <div className="flex gap-1">
          {(
            [
              "All",
              "New",
              "Qualifying",
              "Contacted",
              "Converted",
              "Lost",
            ] as const
          ).map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => {
                setStatusFilter(s);
                setPage(1);
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                statusFilter === s
                  ? "text-white"
                  : "bg-secondary text-muted-foreground hover:bg-accent"
              }`}
              style={
                statusFilter === s
                  ? { background: "oklch(var(--crm-blue))" }
                  : {}
              }
              data-ocid="leads.filter.tab"
            >
              {s}
            </button>
          ))}
        </div>
        <Select
          value={sourceFilter}
          onValueChange={(v) => {
            setSourceFilter(v as LeadSource | "All");
            setPage(1);
          }}
        >
          <SelectTrigger
            className="h-9 w-36 text-xs"
            data-ocid="leads.source.select"
          >
            <SelectValue placeholder="Source" />
          </SelectTrigger>
          <SelectContent>
            {(
              [
                "All",
                "Web",
                "Referral",
                "Cold Call",
                "Social",
                "Event",
                "Other",
              ] as const
            ).map((s) => (
              <SelectItem key={s} value={s} className="text-xs">
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div
        className="rounded-xl border bg-card shadow-card overflow-hidden"
        data-ocid="leads.table"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr
                className="border-b"
                style={{ background: "oklch(0.97 0.005 234)" }}
              >
                {[
                  "Name",
                  "Phone",
                  "Email",
                  "Company",
                  "Source",
                  "Status",
                  "Owner",
                  "Date",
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
              {paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-10 text-center text-sm text-muted-foreground"
                    data-ocid="leads.empty_state"
                  >
                    No leads found
                  </td>
                </tr>
              ) : (
                paginated.map((lead, i) => (
                  <tr
                    key={lead.id}
                    className="hover:bg-accent/30 transition-colors"
                    data-ocid={`leads.item.${i + 1}`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6 flex-shrink-0">
                          <AvatarFallback
                            className="text-[10px] font-bold text-white"
                            style={{ background: "oklch(var(--crm-blue))" }}
                          >
                            {lead.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <button
                          type="button"
                          className="font-medium whitespace-nowrap hover:underline text-left"
                          onClick={() => setSelectedLead(lead)}
                        >
                          {lead.name}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {lead.phone}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <span className="max-w-[160px] truncate block">
                        {lead.email}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium whitespace-nowrap">
                      {lead.company}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {lead.source}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusColors[lead.status]}`}
                      >
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {lead.owner.split(" ")[0]}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {lead.createdAt}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <a
                          href={`tel:${lead.phone}`}
                          className="flex h-7 w-7 items-center justify-center rounded hover:bg-blue-50 transition-colors"
                          title="Call"
                          data-ocid={`leads.call_button.${i + 1}`}
                        >
                          <Phone className="h-3.5 w-3.5 text-muted-foreground hover:text-blue-600" />
                        </a>
                        <a
                          href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex h-7 w-7 items-center justify-center rounded hover:bg-green-50 transition-colors"
                          title="WhatsApp"
                          data-ocid={`leads.whatsapp_button.${i + 1}`}
                        >
                          <MessageCircle className="h-3.5 w-3.5 text-muted-foreground" />
                        </a>
                        <a
                          href={`mailto:${lead.email}`}
                          className="flex h-7 w-7 items-center justify-center rounded hover:bg-purple-50 transition-colors"
                          title="Email"
                          data-ocid={`leads.email_button.${i + 1}`}
                        >
                          <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                        </a>
                        <button
                          type="button"
                          onClick={() => openEdit(lead)}
                          className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent transition-colors"
                          data-ocid={`leads.edit_button.${i + 1}`}
                        >
                          <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(lead.id)}
                          className="flex h-7 w-7 items-center justify-center rounded hover:bg-red-50 transition-colors"
                          data-ocid={`leads.delete_button.${i + 1}`}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t px-4 py-3">
            <span className="text-xs text-muted-foreground">
              Showing {(page - 1) * ITEMS_PER_PAGE + 1}–
              {Math.min(page * ITEMS_PER_PAGE, filtered.length)} of{" "}
              {filtered.length}
            </span>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                data-ocid="leads.pagination_prev"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                data-ocid="leads.pagination_next"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-lg" data-ocid="leads.dialog">
          <DialogHeader>
            <DialogTitle>
              {editingLead ? "Edit Lead" : "Add New Lead"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Full Name *</Label>
              <Input
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="John Doe"
                className="h-9 text-sm"
                data-ocid="leads.name.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Phone *</Label>
              <Input
                value={form.phone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, phone: e.target.value }))
                }
                placeholder="+1 555-0100"
                className="h-9 text-sm"
                data-ocid="leads.phone.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Email *</Label>
              <Input
                value={form.email}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
                placeholder="john@company.com"
                className="h-9 text-sm"
                data-ocid="leads.email.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Company</Label>
              <Input
                value={form.company}
                onChange={(e) =>
                  setForm((f) => ({ ...f, company: e.target.value }))
                }
                placeholder="Acme Corp"
                className="h-9 text-sm"
                data-ocid="leads.company.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Source</Label>
              <Select
                value={form.source}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, source: v as LeadSource }))
                }
              >
                <SelectTrigger
                  className="h-9 text-sm"
                  data-ocid="leads.source_field.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(
                    [
                      "Web",
                      "Referral",
                      "Cold Call",
                      "Social",
                      "Event",
                      "Other",
                    ] as const
                  ).map((s) => (
                    <SelectItem key={s} value={s} className="text-sm">
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, status: v as LeadStatus }))
                }
              >
                <SelectTrigger
                  className="h-9 text-sm"
                  data-ocid="leads.status_field.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(
                    [
                      "New",
                      "Qualifying",
                      "Contacted",
                      "Converted",
                      "Lost",
                    ] as const
                  ).map((s) => (
                    <SelectItem key={s} value={s} className="text-sm">
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label className="text-xs">Owner</Label>
              <Select
                value={form.owner}
                onValueChange={(v) => setForm((f) => ({ ...f, owner: v }))}
              >
                <SelectTrigger
                  className="h-9 text-sm"
                  data-ocid="leads.owner.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[
                    "Emily Rodriguez",
                    "David Kim",
                    "Lisa Thompson",
                    "Michael Chen",
                  ].map((o) => (
                    <SelectItem key={o} value={o} className="text-sm">
                      {o}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label className="text-xs">Notes</Label>
              <Textarea
                value={form.notes || ""}
                onChange={(e) =>
                  setForm((f) => ({ ...f, notes: e.target.value }))
                }
                placeholder="Add any notes..."
                className="text-sm resize-none"
                rows={3}
                data-ocid="leads.notes.textarea"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
              data-ocid="leads.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              style={{ background: "oklch(var(--crm-blue))" }}
              className="text-white"
              data-ocid="leads.submit_button"
            >
              {editingLead ? "Save Changes" : "Add Lead"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Lead Detail Sheet */}
      <Sheet
        open={!!selectedLead}
        onOpenChange={(o) => !o && setSelectedLead(null)}
      >
        <SheetContent className="w-80 sm:w-96 overflow-y-auto">
          {selectedLead && (
            <>
              <SheetHeader className="mb-4">
                <SheetTitle className="text-base">
                  {selectedLead.name}
                </SheetTitle>
                <p className="text-xs text-muted-foreground">
                  {selectedLead.company} · {selectedLead.status}
                </p>
              </SheetHeader>
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Documents ({leadDocs.length})
                </h4>
                {leadDocs.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No documents linked to this lead
                  </p>
                ) : (
                  <div className="space-y-2">
                    {leadDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center gap-2 rounded-lg bg-secondary/50 p-2.5"
                      >
                        <FileText className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                        <div className="min-w-0">
                          <p className="text-xs font-medium truncate">
                            {doc.name}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            {doc.size} · {doc.uploadedAt}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Delete Confirm */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm" data-ocid="leads.delete.dialog">
          <DialogHeader>
            <DialogTitle>Delete Lead</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete this lead? This action cannot be
            undone.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteId(null)}
              data-ocid="leads.delete.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteId && handleDelete(deleteId)}
              data-ocid="leads.delete.confirm_button"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
