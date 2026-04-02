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
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  Calendar,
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
import {
  mockContacts as initialContacts,
  mockCallLogs,
  mockFollowUps,
} from "../data/mockData";
import type { Contact } from "../types";
import {
  contactsTemplateCsv,
  contactsToCSV,
  downloadCSV,
  parseCSV,
  parseExcel,
  rowsToContacts,
} from "../utils/csvUtils";

const emptyContact: Omit<Contact, "id" | "createdAt"> = {
  name: "",
  phone: "",
  email: "",
  whatsapp: "",
  company: "",
  address: "",
  tags: [],
  owner: "Emily Rodriguez",
  notes: "",
};

export default function Contacts() {
  const [contacts, setContacts] = useState<Contact[]>(initialContacts);
  const [search, setSearch] = useState("");
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [form, setForm] =
    useState<Omit<Contact, "id" | "createdAt">>(emptyContact);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState("");

  const importInputRef = useRef<HTMLInputElement>(null);

  const filtered = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.company.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()),
  );

  function openAdd() {
    setEditingContact(null);
    setForm(emptyContact);
    setTagInput("");
    setModalOpen(true);
  }

  function openEdit(c: Contact) {
    setEditingContact(c);
    setForm({
      name: c.name,
      phone: c.phone,
      email: c.email,
      whatsapp: c.whatsapp,
      company: c.company,
      address: c.address,
      tags: [...c.tags],
      owner: c.owner,
      notes: c.notes,
    });
    setTagInput("");
    setModalOpen(true);
  }

  function addTag() {
    const t = tagInput.trim();
    if (t && !form.tags.includes(t)) {
      setForm((f) => ({ ...f, tags: [...f.tags, t] }));
    }
    setTagInput("");
  }

  function removeTag(tag: string) {
    setForm((f) => ({ ...f, tags: f.tags.filter((t) => t !== tag) }));
  }

  function handleSave() {
    if (!form.name || !form.phone || !form.email) {
      toast.error("Name, phone, and email are required");
      return;
    }
    if (editingContact) {
      setContacts((prev) =>
        prev.map((c) => (c.id === editingContact.id ? { ...c, ...form } : c)),
      );
      if (selectedContact?.id === editingContact.id)
        setSelectedContact((prev) => (prev ? { ...prev, ...form } : prev));
      toast.success("Contact updated");
    } else {
      const newC: Contact = {
        id: `c${Date.now()}`,
        ...form,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setContacts((prev) => [newC, ...prev]);
      toast.success("Contact added");
    }
    setModalOpen(false);
  }

  function handleDelete(id: string) {
    setContacts((prev) => prev.filter((c) => c.id !== id));
    if (selectedContact?.id === id) setSelectedContact(null);
    setDeleteId(null);
    toast.success("Contact deleted");
  }

  function handleExport() {
    const csv = contactsToCSV(contacts);
    const date = new Date().toISOString().slice(0, 10);
    downloadCSV(csv, `contacts_export_${date}.csv`);
    toast.success(`Exported ${contacts.length} contacts`);
  }

  function handleDownloadTemplate() {
    downloadCSV(contactsTemplateCsv(), "contacts_template.csv");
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
          const imported = rowsToContacts(rows);
          if (imported.length === 0) {
            toast.error(
              "No valid rows found. Check that your file has a 'name' column.",
            );
            return;
          }
          setContacts((prev) => [...imported, ...prev]);
          toast.success(
            `Imported ${imported.length} contact${imported.length !== 1 ? "s" : ""}`,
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
          const imported = rowsToContacts(rows);
          if (imported.length === 0) {
            toast.error(
              "No valid rows found. Check that your CSV has a 'name' column.",
            );
            return;
          }
          setContacts((prev) => [...imported, ...prev]);
          toast.success(
            `Imported ${imported.length} contact${imported.length !== 1 ? "s" : ""}`,
          );
        } catch {
          toast.error("Failed to parse CSV file.");
        }
      };
      reader.readAsText(file);
    }
  }

  const contactCalls = selectedContact
    ? mockCallLogs.filter((cl) => cl.contactName === selectedContact.name)
    : [];
  const contactFollowUps = selectedContact
    ? mockFollowUps.filter((fu) => fu.contactName === selectedContact.name)
    : [];
  const { docs: allDocs } = useDocuments();
  const contactDocs = selectedContact
    ? allDocs.filter(
        (d) =>
          d.linkedType === "Contact" && d.linkedTo === selectedContact.name,
      )
    : [];

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Contacts</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {contacts.length} clients in database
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
            data-ocid="contacts.import_button"
          >
            <Upload className="h-3.5 w-3.5" /> Import
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-9 text-xs gap-1.5"
            onClick={handleExport}
            data-ocid="contacts.export_button"
          >
            <Download className="h-3.5 w-3.5" /> Export
          </Button>
          <Button
            onClick={openAdd}
            style={{ background: "oklch(var(--crm-blue))" }}
            className="text-white h-9 text-xs"
            data-ocid="contacts.add_button"
          >
            <Plus className="mr-1.5 h-4 w-4" /> Add Contact
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search contacts..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-8 h-9 text-sm"
          data-ocid="contacts.search_input"
        />
      </div>

      {/* Table */}
      <div
        className="rounded-xl border bg-card shadow-card overflow-hidden"
        data-ocid="contacts.table"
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
                  "WhatsApp",
                  "Company",
                  "Tags",
                  "Owner",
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
                    colSpan={8}
                    className="px-4 py-10 text-center text-sm text-muted-foreground"
                    data-ocid="contacts.empty_state"
                  >
                    No contacts found
                  </td>
                </tr>
              ) : (
                filtered.map((c, i) => (
                  <tr
                    key={c.id}
                    className="hover:bg-accent/30 transition-colors cursor-pointer"
                    onClick={() => setSelectedContact(c)}
                    onKeyDown={(e) =>
                      e.key === "Enter" && setSelectedContact(c)
                    }
                    data-ocid={`contacts.item.${i + 1}`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6 flex-shrink-0">
                          <AvatarFallback
                            className="text-[10px] font-bold text-white"
                            style={{ background: "oklch(0.65 0.16 290)" }}
                          >
                            {c.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium whitespace-nowrap">
                          {c.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {c.phone}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <span className="max-w-[160px] truncate block">
                        {c.email}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {c.whatsapp}
                    </td>
                    <td className="px-4 py-3 font-medium whitespace-nowrap">
                      {c.company}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {c.tags.slice(0, 2).map((t) => (
                          <Badge
                            key={t}
                            variant="secondary"
                            className="text-[10px] px-1.5 py-0"
                          >
                            {t}
                          </Badge>
                        ))}
                        {c.tags.length > 2 && (
                          <span className="text-[10px] text-muted-foreground">
                            +{c.tags.length - 2}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {c.owner.split(" ")[0]}
                    </td>
                    <td className="px-4 py-3">
                      <div
                        className="flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                      >
                        <a
                          href={`tel:${c.phone}`}
                          className="flex h-7 w-7 items-center justify-center rounded hover:bg-blue-50"
                          title="Call"
                          data-ocid={`contacts.call_button.${i + 1}`}
                        >
                          <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                        </a>
                        <a
                          href={`https://wa.me/${c.whatsapp.replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex h-7 w-7 items-center justify-center rounded hover:bg-green-50"
                          title="WhatsApp"
                          data-ocid={`contacts.whatsapp_button.${i + 1}`}
                        >
                          <MessageCircle className="h-3.5 w-3.5 text-muted-foreground" />
                        </a>
                        <a
                          href={`mailto:${c.email}`}
                          className="flex h-7 w-7 items-center justify-center rounded hover:bg-purple-50"
                          title="Email"
                          data-ocid={`contacts.email_button.${i + 1}`}
                        >
                          <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                        </a>
                        <button
                          type="button"
                          onClick={() => openEdit(c)}
                          className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent"
                          data-ocid={`contacts.edit_button.${i + 1}`}
                        >
                          <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(c.id)}
                          className="flex h-7 w-7 items-center justify-center rounded hover:bg-red-50"
                          data-ocid={`contacts.delete_button.${i + 1}`}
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
      </div>

      {/* Contact Detail Sheet */}
      <Sheet
        open={!!selectedContact}
        onOpenChange={(o) => !o && setSelectedContact(null)}
      >
        <SheetContent
          className="w-96 overflow-y-auto"
          data-ocid="contacts.detail.sheet"
        >
          {selectedContact && (
            <>
              <SheetHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback
                      className="text-base font-bold text-white"
                      style={{ background: "oklch(0.65 0.16 290)" }}
                    >
                      {selectedContact.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <SheetTitle className="text-base">
                      {selectedContact.name}
                    </SheetTitle>
                    <p className="text-xs text-muted-foreground">
                      {selectedContact.company}
                    </p>
                  </div>
                </div>
              </SheetHeader>

              {/* Actions */}
              <div className="flex gap-2 mb-4">
                <a href={`tel:${selectedContact.phone}`} className="flex-1">
                  <Button
                    size="sm"
                    className="w-full text-xs text-white"
                    style={{ background: "oklch(var(--crm-blue))" }}
                    data-ocid="contacts.sheet.call_button"
                  >
                    <Phone className="mr-1.5 h-3.5 w-3.5" /> Call
                  </Button>
                </a>
                <a
                  href={`https://wa.me/${selectedContact.whatsapp.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1"
                >
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full text-xs"
                    data-ocid="contacts.sheet.whatsapp_button"
                  >
                    <MessageCircle className="mr-1.5 h-3.5 w-3.5" /> WhatsApp
                  </Button>
                </a>
                <a href={`mailto:${selectedContact.email}`} className="flex-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full text-xs"
                    data-ocid="contacts.sheet.email_button"
                  >
                    <Mail className="mr-1.5 h-3.5 w-3.5" /> Email
                  </Button>
                </a>
              </div>

              <Separator className="mb-4" />

              {/* Details */}
              <div className="space-y-2.5 mb-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Contact Details
                </h4>
                {[
                  { label: "Phone", value: selectedContact.phone },
                  { label: "Email", value: selectedContact.email },
                  { label: "WhatsApp", value: selectedContact.whatsapp },
                  { label: "Address", value: selectedContact.address || "—" },
                  { label: "Owner", value: selectedContact.owner },
                ].map(({ label, value }) => (
                  <div key={label} className="flex gap-2">
                    <span className="text-xs text-muted-foreground w-20 flex-shrink-0">
                      {label}
                    </span>
                    <span className="text-xs font-medium break-all">
                      {value}
                    </span>
                  </div>
                ))}
                <div className="flex gap-2">
                  <span className="text-xs text-muted-foreground w-20 flex-shrink-0">
                    Tags
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {selectedContact.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-secondary px-2 py-0.5 text-[11px]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                {selectedContact.notes && (
                  <div className="flex gap-2">
                    <span className="text-xs text-muted-foreground w-20 flex-shrink-0">
                      Notes
                    </span>
                    <span className="text-xs">{selectedContact.notes}</span>
                  </div>
                )}
              </div>

              <Separator className="mb-4" />

              {/* Linked Calls */}
              <div className="mb-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Call History ({contactCalls.length})
                </h4>
                {contactCalls.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No calls logged
                  </p>
                ) : (
                  <div className="space-y-2">
                    {contactCalls.slice(0, 3).map((call) => (
                      <div
                        key={call.id}
                        className="rounded-lg bg-secondary/50 p-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium">
                            {call.disposition}
                          </span>
                          <span className="text-muted-foreground">
                            {call.duration}
                          </span>
                        </div>
                        <p className="text-muted-foreground mt-0.5">
                          {call.dateTime} · {call.direction}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Follow-ups */}
              <div className="mb-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Follow-ups ({contactFollowUps.length})
                </h4>
                {contactFollowUps.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No follow-ups</p>
                ) : (
                  <div className="space-y-2">
                    {contactFollowUps.slice(0, 3).map((fu) => (
                      <div
                        key={fu.id}
                        className="rounded-lg bg-secondary/50 p-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{fu.type}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] ${
                              fu.status === "Overdue"
                                ? "bg-red-100 text-red-700"
                                : fu.status === "Completed"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {fu.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground mt-0.5">
                          <Calendar className="h-3 w-3" />
                          <span>{fu.scheduledAt}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Documents */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Documents ({contactDocs.length})
                </h4>
                {contactDocs.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No documents linked
                  </p>
                ) : (
                  <div className="space-y-2">
                    {contactDocs.map((doc) => (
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

      {/* Add/Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-lg" data-ocid="contacts.dialog">
          <DialogHeader>
            <DialogTitle>
              {editingContact ? "Edit Contact" : "Add New Contact"}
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
                placeholder="Jane Smith"
                className="h-9 text-sm"
                data-ocid="contacts.name.input"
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
                data-ocid="contacts.phone.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Email *</Label>
              <Input
                value={form.email}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
                placeholder="jane@company.com"
                className="h-9 text-sm"
                data-ocid="contacts.email.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">WhatsApp</Label>
              <Input
                value={form.whatsapp}
                onChange={(e) =>
                  setForm((f) => ({ ...f, whatsapp: e.target.value }))
                }
                placeholder="+1 555-0100"
                className="h-9 text-sm"
                data-ocid="contacts.whatsapp.input"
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
                data-ocid="contacts.company.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Address</Label>
              <Input
                value={form.address || ""}
                onChange={(e) =>
                  setForm((f) => ({ ...f, address: e.target.value }))
                }
                placeholder="123 Main St"
                className="h-9 text-sm"
                data-ocid="contacts.address.input"
              />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label className="text-xs">Tags</Label>
              <div className="flex gap-2">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                  placeholder="Type tag and press Enter"
                  className="h-9 text-sm flex-1"
                  data-ocid="contacts.tag.input"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addTag}
                  className="h-9"
                >
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-1 mt-1">
                {form.tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs"
                  >
                    {t}
                    <button
                      type="button"
                      onClick={() => removeTag(t)}
                      className="hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label className="text-xs">Owner</Label>
              <Input
                value={form.owner}
                onChange={(e) =>
                  setForm((f) => ({ ...f, owner: e.target.value }))
                }
                placeholder="Owner name"
                className="h-9 text-sm"
                data-ocid="contacts.owner.input"
              />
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
                data-ocid="contacts.notes.textarea"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
              data-ocid="contacts.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              style={{ background: "oklch(var(--crm-blue))" }}
              className="text-white"
              data-ocid="contacts.submit_button"
            >
              {editingContact ? "Save Changes" : "Add Contact"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm" data-ocid="contacts.delete.dialog">
          <DialogHeader>
            <DialogTitle>Delete Contact</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete this contact? This action cannot be
            undone.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteId(null)}
              data-ocid="contacts.delete.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteId && handleDelete(deleteId)}
              data-ocid="contacts.delete.confirm_button"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
