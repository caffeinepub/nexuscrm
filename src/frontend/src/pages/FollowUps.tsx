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
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  List,
  Pencil,
  Plus,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { mockFollowUps as initialFollowUps } from "../data/mockData";
import type {
  FollowUp,
  FollowUpPriority,
  FollowUpStatus,
  FollowUpType,
} from "../types";

const priorityColors: Record<FollowUpPriority, string> = {
  High: "bg-red-100 text-red-700",
  Medium: "bg-amber-100 text-amber-700",
  Low: "bg-green-100 text-green-700",
};

const statusColors: Record<FollowUpStatus, string> = {
  Pending: "bg-blue-100 text-blue-700",
  Completed: "bg-green-100 text-green-700",
  Overdue: "bg-red-100 text-red-700",
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const emptyFollowUp: Omit<FollowUp, "id"> = {
  contactName: "",
  type: "Call",
  scheduledAt: "",
  priority: "Medium",
  status: "Pending",
  agent: "Emily Rodriguez",
  notes: "",
};

export default function FollowUps() {
  const [followUps, setFollowUps] = useState<FollowUp[]>(initialFollowUps);
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFU, setEditingFU] = useState<FollowUp | null>(null);
  const [form, setForm] = useState<Omit<FollowUp, "id">>(emptyFollowUp);
  const [calMonth, setCalMonth] = useState(new Date(2026, 3, 1)); // April 2026

  function openAdd() {
    setEditingFU(null);
    setForm(emptyFollowUp);
    setModalOpen(true);
  }

  function openEdit(fu: FollowUp) {
    setEditingFU(fu);
    setForm({
      contactName: fu.contactName,
      type: fu.type,
      scheduledAt: fu.scheduledAt,
      priority: fu.priority,
      status: fu.status,
      agent: fu.agent,
      notes: fu.notes,
    });
    setModalOpen(true);
  }

  function handleSave() {
    if (!form.contactName || !form.scheduledAt) {
      toast.error("Contact name and scheduled time are required");
      return;
    }
    if (editingFU) {
      setFollowUps((prev) =>
        prev.map((fu) => (fu.id === editingFU.id ? { ...fu, ...form } : fu)),
      );
      toast.success("Follow-up updated");
    } else {
      setFollowUps((prev) => [{ id: `fu${Date.now()}`, ...form }, ...prev]);
      toast.success("Follow-up scheduled");
    }
    setModalOpen(false);
  }

  function markComplete(id: string) {
    setFollowUps((prev) =>
      prev.map((fu) => (fu.id === id ? { ...fu, status: "Completed" } : fu)),
    );
    toast.success("Marked as complete");
  }

  // Calendar helpers
  const year = calMonth.getFullYear();
  const month = calMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: firstDay + daysInMonth }, (_, i) =>
    i < firstDay ? null : i - firstDay + 1,
  );

  function getFUCountForDay(day: number) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return followUps.filter((fu) => fu.scheduledAt.startsWith(dateStr)).length;
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Follow-Ups</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {followUps.filter((f) => f.status === "Pending").length} pending
            {followUps.filter((f) => f.status === "Overdue").length > 0 && (
              <span className="ml-2 text-red-600 font-medium">
                · {followUps.filter((f) => f.status === "Overdue").length}{" "}
                overdue
              </span>
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <div className="flex rounded-lg border overflow-hidden">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors ${
                viewMode === "list"
                  ? "text-white"
                  : "text-muted-foreground hover:bg-accent"
              }`}
              style={
                viewMode === "list"
                  ? { background: "oklch(var(--crm-blue))" }
                  : {}
              }
              data-ocid="followups.list.tab"
            >
              <List className="h-3.5 w-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setViewMode("calendar")}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors ${
                viewMode === "calendar"
                  ? "text-white"
                  : "text-muted-foreground hover:bg-accent"
              }`}
              style={
                viewMode === "calendar"
                  ? { background: "oklch(var(--crm-blue))" }
                  : {}
              }
              data-ocid="followups.calendar.tab"
            >
              <Calendar className="h-3.5 w-3.5" /> Calendar
            </button>
          </div>
          <Button
            onClick={openAdd}
            style={{ background: "oklch(var(--crm-blue))" }}
            className="text-white"
            data-ocid="followups.add_button"
          >
            <Plus className="mr-1.5 h-4 w-4" /> Add Follow-up
          </Button>
        </div>
      </div>

      {viewMode === "list" ? (
        <div
          className="rounded-xl border bg-card shadow-card overflow-hidden"
          data-ocid="followups.table"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr
                  className="border-b"
                  style={{ background: "oklch(0.97 0.005 234)" }}
                >
                  {[
                    "Contact",
                    "Type",
                    "Scheduled",
                    "Priority",
                    "Status",
                    "Agent",
                    "Notes",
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
                {followUps.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-10 text-center text-sm text-muted-foreground"
                      data-ocid="followups.empty_state"
                    >
                      No follow-ups
                    </td>
                  </tr>
                ) : (
                  followUps.map((fu, i) => (
                    <tr
                      key={fu.id}
                      className="hover:bg-accent/30 transition-colors"
                      data-ocid={`followups.item.${i + 1}`}
                    >
                      <td className="px-4 py-3 font-medium">
                        {fu.contactName}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium">
                          {fu.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                        {fu.scheduledAt}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${priorityColors[fu.priority]}`}
                        >
                          {fu.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${statusColors[fu.status]}`}
                        >
                          {fu.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                        {fu.agent.split(" ")[0]}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground max-w-32">
                        <span className="truncate block">
                          {fu.notes || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          {fu.status !== "Completed" && (
                            <button
                              type="button"
                              onClick={() => markComplete(fu.id)}
                              className="flex h-7 w-7 items-center justify-center rounded hover:bg-green-50 transition-colors"
                              title="Mark complete"
                              data-ocid={`followups.complete_button.${i + 1}`}
                            >
                              <Check className="h-3.5 w-3.5 text-green-600" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openEdit(fu)}
                            className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent transition-colors"
                            data-ocid={`followups.edit_button.${i + 1}`}
                          >
                            <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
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
      ) : (
        /* Calendar View */
        <div
          className="rounded-xl border bg-card shadow-card overflow-hidden"
          data-ocid="followups.calendar.card"
        >
          {/* Month Nav */}
          <div className="flex items-center justify-between border-b px-6 py-4">
            <button
              type="button"
              onClick={() =>
                setCalMonth(
                  (d) => new Date(d.getFullYear(), d.getMonth() - 1, 1),
                )
              }
              className="flex h-8 w-8 items-center justify-center rounded hover:bg-accent"
              data-ocid="followups.calendar.prev_button"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h3 className="text-sm font-semibold">
              {MONTHS[month]} {year}
            </h3>
            <button
              type="button"
              onClick={() =>
                setCalMonth(
                  (d) => new Date(d.getFullYear(), d.getMonth() + 1, 1),
                )
              }
              className="flex h-8 w-8 items-center justify-center rounded hover:bg-accent"
              data-ocid="followups.calendar.next_button"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          {/* Day Headers */}
          <div className="grid grid-cols-7 border-b">
            {DAYS.map((d) => (
              <div
                key={d}
                className="py-3 text-center text-xs font-semibold text-muted-foreground"
              >
                {d}
              </div>
            ))}
          </div>
          {/* Days */}
          <div className="grid grid-cols-7">
            {days.map((day, i) => {
              const count = day ? getFUCountForDay(day) : 0;
              const calKey = day
                ? `${year}-${month}-${day}`
                : `pad-${year}-${month}-${i}`;
              return (
                <div
                  key={calKey}
                  className={`min-h-16 border-b border-r p-2 ${
                    day ? "hover:bg-accent/30 cursor-pointer" : ""
                  } ${i % 7 === 6 ? "border-r-0" : ""}`}
                >
                  {day && (
                    <>
                      <span
                        className={`text-xs font-medium ${
                          day === new Date().getDate() &&
                          month === new Date().getMonth() &&
                          year === new Date().getFullYear()
                            ? "flex h-6 w-6 items-center justify-center rounded-full text-white"
                            : ""
                        }`}
                        style={
                          day === new Date().getDate() &&
                          month === new Date().getMonth() &&
                          year === new Date().getFullYear()
                            ? { background: "oklch(var(--crm-blue))" }
                            : {}
                        }
                      >
                        {day}
                      </span>
                      {count > 0 && (
                        <div className="mt-1 flex flex-col gap-0.5">
                          {Array.from(
                            { length: Math.min(count, 3) },
                            (_, j) => (
                              <div
                                key={`dot-${j}-${day}`}
                                className="h-1.5 rounded-full"
                                style={{ background: "oklch(var(--crm-blue))" }}
                              />
                            ),
                          )}
                          {count > 3 && (
                            <span className="text-[10px] text-muted-foreground">
                              +{count - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md" data-ocid="followups.dialog">
          <DialogHeader>
            <DialogTitle>
              {editingFU ? "Edit Follow-up" : "Schedule Follow-up"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="col-span-2 space-y-1.5">
              <Label className="text-xs">Contact Name *</Label>
              <Input
                value={form.contactName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, contactName: e.target.value }))
                }
                className="h-9 text-sm"
                data-ocid="followups.contact.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Type</Label>
              <Select
                value={form.type}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, type: v as FollowUpType }))
                }
              >
                <SelectTrigger
                  className="h-9 text-sm"
                  data-ocid="followups.type.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(
                    ["Call", "Email", "WhatsApp", "Meeting", "Demo"] as const
                  ).map((t) => (
                    <SelectItem key={t} value={t} className="text-sm">
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Priority</Label>
              <Select
                value={form.priority}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, priority: v as FollowUpPriority }))
                }
              >
                <SelectTrigger
                  className="h-9 text-sm"
                  data-ocid="followups.priority.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["High", "Medium", "Low"] as const).map((p) => (
                    <SelectItem key={p} value={p} className="text-sm">
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Scheduled At *</Label>
              <Input
                type="datetime-local"
                value={form.scheduledAt.replace(" ", "T")}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    scheduledAt: e.target.value.replace("T", " "),
                  }))
                }
                className="h-9 text-sm"
                data-ocid="followups.scheduled.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, status: v as FollowUpStatus }))
                }
              >
                <SelectTrigger
                  className="h-9 text-sm"
                  data-ocid="followups.status.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["Pending", "Completed", "Overdue"] as const).map((s) => (
                    <SelectItem key={s} value={s} className="text-sm">
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Agent</Label>
              <Select
                value={form.agent}
                onValueChange={(v) => setForm((f) => ({ ...f, agent: v }))}
              >
                <SelectTrigger
                  className="h-9 text-sm"
                  data-ocid="followups.agent.select"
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
            <div className="col-span-2 space-y-1.5">
              <Label className="text-xs">Notes</Label>
              <Textarea
                value={form.notes || ""}
                onChange={(e) =>
                  setForm((f) => ({ ...f, notes: e.target.value }))
                }
                className="text-sm resize-none"
                rows={3}
                data-ocid="followups.notes.textarea"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
              data-ocid="followups.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              style={{ background: "oklch(var(--crm-blue))" }}
              className="text-white"
              data-ocid="followups.submit_button"
            >
              {editingFU ? "Save Changes" : "Schedule"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
