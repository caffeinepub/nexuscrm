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
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Mic,
  PhoneIncoming,
  PhoneOutgoing,
  Plus,
  Search,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  mockCallLogs as initialCalls,
  mockDispositions,
} from "../data/mockData";
import type { CallDirection, CallDisposition, CallLog } from "../types";

const dispositionColors: Record<CallDisposition, string> = {
  Interested: "bg-green-100 text-green-700",
  "Not Interested": "bg-red-100 text-red-700",
  Callback: "bg-blue-100 text-blue-700",
  "Busy/No Answer": "bg-gray-100 text-gray-600",
  "Wrong Number": "bg-orange-100 text-orange-700",
  DND: "bg-red-100 text-red-800",
};

const ITEMS_PER_PAGE = 10;

const MAIN_DISPOSITIONS: CallDisposition[] = [
  "Interested",
  "Not Interested",
  "Callback",
  "Busy/No Answer",
  "Wrong Number",
  "DND",
];

type Step = 1 | 2 | 3;

interface LogCallForm {
  contactName: string;
  contactPhone: string;
  agent: string;
  direction: CallDirection;
  duration: string;
  notes: string;
  disposition: CallDisposition | "";
  subDisposition: string;
  recordingFile: File | null;
}

const emptyForm: LogCallForm = {
  contactName: "",
  contactPhone: "",
  agent: "Emily Rodriguez",
  direction: "OUT",
  duration: "0:00",
  notes: "",
  disposition: "",
  subDisposition: "",
  recordingFile: null,
};

export default function Calls() {
  const [calls, setCalls] = useState<CallLog[]>(initialCalls);
  const [search, setSearch] = useState("");
  const [agentFilter, setAgentFilter] = useState("All");
  const [dispositionFilter, setDispositionFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<LogCallForm>(emptyForm);

  const filtered = calls.filter((c) => {
    const matchSearch =
      c.contactName.toLowerCase().includes(search.toLowerCase()) ||
      c.agent.toLowerCase().includes(search.toLowerCase());
    const matchAgent = agentFilter === "All" || c.agent === agentFilter;
    const matchDisp =
      dispositionFilter === "All" || c.disposition === dispositionFilter;
    return matchSearch && matchAgent && matchDisp;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );

  const subDispositions = form.disposition
    ? mockDispositions.find((d) => d.name === form.disposition)
        ?.subDispositions || []
    : [];

  function openModal() {
    setForm(emptyForm);
    setStep(1);
    setModalOpen(true);
  }

  function handleNext() {
    if (step === 1) {
      if (!form.contactName || !form.contactPhone) {
        toast.error("Contact name and phone are required");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!form.disposition) {
        toast.error("Please select a disposition");
        return;
      }
      setStep(3);
    }
  }

  function handleSave() {
    if (!form.subDisposition) {
      toast.error("Please select a sub-disposition");
      return;
    }
    const newCall: CallLog = {
      id: `cl${Date.now()}`,
      dateTime: new Date().toISOString().slice(0, 16).replace("T", " "),
      contactName: form.contactName,
      contactPhone: form.contactPhone,
      agent: form.agent,
      direction: form.direction,
      duration: form.duration,
      disposition: form.disposition as CallDisposition,
      subDisposition: form.subDisposition,
      notes: form.notes,
      hasRecording: !!form.recordingFile,
      recordingFile: form.recordingFile?.name,
    };
    setCalls((prev) => [newCall, ...prev]);
    setModalOpen(false);
    toast.success("Call logged successfully");
  }

  function simulateDownload(fileName: string) {
    const blob = new Blob(["Simulated recording content"], {
      type: "audio/mpeg",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName || "recording.mp3";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Download started");
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Call Logs</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {calls.length} calls recorded
          </p>
        </div>
        <Button
          onClick={openModal}
          style={{ background: "oklch(var(--crm-blue))" }}
          className="text-white"
          data-ocid="calls.add_button"
        >
          <Plus className="mr-1.5 h-4 w-4" /> Log Call
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search calls..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-8 h-9 text-sm"
            data-ocid="calls.search_input"
          />
        </div>
        <Select
          value={agentFilter}
          onValueChange={(v) => {
            setAgentFilter(v);
            setPage(1);
          }}
        >
          <SelectTrigger
            className="h-9 w-44 text-xs"
            data-ocid="calls.agent.select"
          >
            <Filter className="mr-1.5 h-3.5 w-3.5" />
            <SelectValue placeholder="Agent" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All" className="text-xs">
              All Agents
            </SelectItem>
            {[
              "Emily Rodriguez",
              "David Kim",
              "Lisa Thompson",
              "Michael Chen",
            ].map((a) => (
              <SelectItem key={a} value={a} className="text-xs">
                {a}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={dispositionFilter}
          onValueChange={(v) => {
            setDispositionFilter(v);
            setPage(1);
          }}
        >
          <SelectTrigger
            className="h-9 w-44 text-xs"
            data-ocid="calls.disposition.select"
          >
            <SelectValue placeholder="Disposition" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All" className="text-xs">
              All Dispositions
            </SelectItem>
            {MAIN_DISPOSITIONS.map((d) => (
              <SelectItem key={d} value={d} className="text-xs">
                {d}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div
        className="rounded-xl border bg-card shadow-card overflow-hidden"
        data-ocid="calls.table"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr
                className="border-b"
                style={{ background: "oklch(0.97 0.005 234)" }}
              >
                {[
                  "Date/Time",
                  "Contact",
                  "Agent",
                  "Direction",
                  "Duration",
                  "Disposition",
                  "Sub-Disposition",
                  "Recording",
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
                    colSpan={8}
                    className="px-4 py-10 text-center text-sm text-muted-foreground"
                    data-ocid="calls.empty_state"
                  >
                    No calls found
                  </td>
                </tr>
              ) : (
                paginated.map((call, i) => (
                  <tr
                    key={call.id}
                    className="hover:bg-accent/30 transition-colors"
                    data-ocid={`calls.item.${i + 1}`}
                  >
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {call.dateTime}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{call.contactName}</p>
                      <p className="text-muted-foreground">
                        {call.contactPhone}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {call.agent.split(" ")[0]}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          call.direction === "IN"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-purple-100 text-purple-700"
                        }`}
                      >
                        {call.direction === "IN" ? (
                          <PhoneIncoming className="h-2.5 w-2.5" />
                        ) : (
                          <PhoneOutgoing className="h-2.5 w-2.5" />
                        )}
                        {call.direction}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {call.duration}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${dispositionColors[call.disposition]}`}
                      >
                        {call.disposition}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {call.subDisposition}
                    </td>
                    <td className="px-4 py-3">
                      {call.hasRecording ? (
                        <button
                          type="button"
                          onClick={() =>
                            simulateDownload(
                              call.recordingFile ||
                                `${call.contactName}_recording.mp3`,
                            )
                          }
                          className="flex items-center gap-1 text-[11px] font-medium hover:underline"
                          style={{ color: "oklch(var(--crm-blue))" }}
                          data-ocid={`calls.download_button.${i + 1}`}
                        >
                          <Download className="h-3 w-3" /> Download
                        </button>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">
                          —
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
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
                data-ocid="calls.pagination_prev"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                data-ocid="calls.pagination_next"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Log Call Multi-Step Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md" data-ocid="calls.log.dialog">
          <DialogHeader>
            <DialogTitle>Log Call — Step {step} of 3</DialogTitle>
            <div className="flex gap-1 mt-2">
              {([1, 2, 3] as const).map((s) => (
                <div
                  key={s}
                  className="h-1.5 flex-1 rounded-full"
                  style={{
                    background:
                      s <= step
                        ? "oklch(var(--crm-blue))"
                        : "oklch(var(--border))",
                  }}
                />
              ))}
            </div>
          </DialogHeader>

          {step === 1 && (
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Contact Name *</Label>
                  <Input
                    value={form.contactName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, contactName: e.target.value }))
                    }
                    className="h-9 text-sm"
                    data-ocid="calls.contact_name.input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Phone *</Label>
                  <Input
                    value={form.contactPhone}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, contactPhone: e.target.value }))
                    }
                    className="h-9 text-sm"
                    data-ocid="calls.contact_phone.input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Agent</Label>
                  <Select
                    value={form.agent}
                    onValueChange={(v) => setForm((f) => ({ ...f, agent: v }))}
                  >
                    <SelectTrigger
                      className="h-9 text-sm"
                      data-ocid="calls.agent_field.select"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[
                        "Emily Rodriguez",
                        "David Kim",
                        "Lisa Thompson",
                        "Michael Chen",
                      ].map((a) => (
                        <SelectItem key={a} value={a} className="text-sm">
                          {a}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Direction</Label>
                  <Select
                    value={form.direction}
                    onValueChange={(v) =>
                      setForm((f) => ({ ...f, direction: v as CallDirection }))
                    }
                  >
                    <SelectTrigger
                      className="h-9 text-sm"
                      data-ocid="calls.direction.select"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OUT" className="text-sm">
                        Outbound
                      </SelectItem>
                      <SelectItem value="IN" className="text-sm">
                        Inbound
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Duration (m:ss)</Label>
                  <Input
                    value={form.duration}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, duration: e.target.value }))
                    }
                    placeholder="4:32"
                    className="h-9 text-sm"
                    data-ocid="calls.duration.input"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Notes</Label>
                <Textarea
                  value={form.notes}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, notes: e.target.value }))
                  }
                  className="text-sm resize-none"
                  rows={3}
                  data-ocid="calls.notes.textarea"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="py-2">
              <Label className="text-xs mb-3 block">Select Disposition *</Label>
              <div className="grid grid-cols-2 gap-2">
                {MAIN_DISPOSITIONS.map((d) => (
                  <button
                    type="button"
                    key={d}
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        disposition: d,
                        subDisposition: "",
                      }))
                    }
                    className={`rounded-xl border-2 p-3 text-left text-sm font-medium transition-all ${
                      form.disposition === d
                        ? "border-primary"
                        : "border-border hover:border-muted-foreground"
                    }`}
                    style={
                      form.disposition === d
                        ? {
                            borderColor: "oklch(var(--crm-blue))",
                            background: "oklch(0.93 0.04 258)",
                          }
                        : {}
                    }
                    data-ocid={`calls.disposition.${d.toLowerCase().replace(/[^a-z0-9]/g, "")}.button`}
                  >
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium mb-1 ${dispositionColors[d]}`}
                    >
                      {d}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label className="text-xs">Sub-Disposition *</Label>
                <Select
                  value={form.subDisposition}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, subDisposition: v }))
                  }
                >
                  <SelectTrigger
                    className="h-9 text-sm"
                    data-ocid="calls.subdisposition.select"
                  >
                    <SelectValue placeholder="Select sub-disposition" />
                  </SelectTrigger>
                  <SelectContent>
                    {subDispositions.map((sd) => (
                      <SelectItem
                        key={sd.id}
                        value={sd.name}
                        className="text-sm"
                      >
                        {sd.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Attach Recording (Optional)</Label>
                <label
                  className="flex items-center gap-2 cursor-pointer rounded-lg border-2 border-dashed p-4 hover:bg-accent/50 transition-colors"
                  data-ocid="calls.recording.dropzone"
                >
                  <Mic className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {form.recordingFile
                      ? form.recordingFile.name
                      : "Click to upload recording"}
                  </span>
                  <input
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        recordingFile: e.target.files?.[0] || null,
                      }))
                    }
                  />
                </label>
              </div>
            </div>
          )}

          <DialogFooter>
            {step > 1 && (
              <Button
                variant="outline"
                onClick={() => setStep((s) => (s - 1) as Step)}
                data-ocid="calls.back_button"
              >
                Back
              </Button>
            )}
            {step < 3 ? (
              <Button
                onClick={handleNext}
                style={{ background: "oklch(var(--crm-blue))" }}
                className="text-white"
                data-ocid="calls.next_button"
              >
                Next
              </Button>
            ) : (
              <Button
                onClick={handleSave}
                style={{ background: "oklch(var(--crm-blue))" }}
                className="text-white"
                data-ocid="calls.submit_button"
              >
                Log Call
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
