import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { Clock, DollarSign, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { mockDeals as initialDeals } from "../data/mockData";
import type { Deal, DealStage } from "../types";

const STAGES: DealStage[] = [
  "Prospecting",
  "Qualification",
  "Proposal",
  "Negotiation",
  "Closed Won",
];

const stageColors: Record<
  DealStage,
  { bg: string; header: string; badge: string }
> = {
  Prospecting: {
    bg: "oklch(0.96 0.01 258)",
    header: "oklch(0.52 0.18 258)",
    badge: "bg-blue-100 text-blue-700",
  },
  Qualification: {
    bg: "oklch(0.96 0.01 290)",
    header: "oklch(0.65 0.16 290)",
    badge: "bg-purple-100 text-purple-700",
  },
  Proposal: {
    bg: "oklch(0.97 0.02 70)",
    header: "oklch(0.75 0.15 70)",
    badge: "bg-amber-100 text-amber-700",
  },
  Negotiation: {
    bg: "oklch(0.97 0.02 45)",
    header: "oklch(0.68 0.18 45)",
    badge: "bg-orange-100 text-orange-700",
  },
  "Closed Won": {
    bg: "oklch(0.96 0.02 145)",
    header: "oklch(0.62 0.16 145)",
    badge: "bg-green-100 text-green-700",
  },
};

const emptyDeal: Omit<Deal, "id" | "createdAt"> = {
  title: "",
  company: "",
  value: 0,
  stage: "Prospecting",
  owner: "Emily Rodriguez",
  ownerInitials: "ER",
  daysInStage: 0,
  notes: "",
};

const ownerMap: Record<string, string> = {
  "Emily Rodriguez": "ER",
  "David Kim": "DK",
  "Lisa Thompson": "LT",
  "Michael Chen": "MC",
};

export default function Pipeline() {
  const [deals, setDeals] = useState<Deal[]>(initialDeals);
  const [addOpen, setAddOpen] = useState(false);
  const [editDeal, setEditDeal] = useState<Deal | null>(null);
  const [form, setForm] = useState<Omit<Deal, "id" | "createdAt">>(emptyDeal);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  function openAdd() {
    setForm(emptyDeal);
    setAddOpen(true);
  }

  function openEdit(deal: Deal) {
    setEditDeal(deal);
    setForm({
      title: deal.title,
      company: deal.company,
      value: deal.value,
      stage: deal.stage,
      owner: deal.owner,
      ownerInitials: deal.ownerInitials,
      daysInStage: deal.daysInStage,
      notes: deal.notes,
    });
  }

  function handleSave(isEdit: boolean) {
    if (!form.title || !form.company) {
      toast.error("Title and company are required");
      return;
    }
    const initials =
      ownerMap[form.owner] ||
      form.owner
        .split(" ")
        .map((n) => n[0])
        .join("");
    if (isEdit && editDeal) {
      setDeals((prev) =>
        prev.map((d) =>
          d.id === editDeal.id ? { ...d, ...form, ownerInitials: initials } : d,
        ),
      );
      setEditDeal(null);
      toast.success("Deal updated");
    } else {
      const newDeal: Deal = {
        id: `d${Date.now()}`,
        ...form,
        ownerInitials: initials,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setDeals((prev) => [newDeal, ...prev]);
      setAddOpen(false);
      toast.success("Deal added");
    }
  }

  function handleDelete(id: string) {
    setDeals((prev) => prev.filter((d) => d.id !== id));
    setDeleteId(null);
    toast.success("Deal removed");
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Sales Pipeline</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {deals.length} deals across {STAGES.length} stages
          </p>
        </div>
        <Button
          onClick={openAdd}
          style={{ background: "oklch(var(--crm-blue))" }}
          className="text-white"
          data-ocid="pipeline.add_button"
        >
          <Plus className="mr-1.5 h-4 w-4" /> Add Deal
        </Button>
      </div>

      {/* Kanban Board */}
      <div
        className="flex gap-4 overflow-x-auto pb-4"
        data-ocid="pipeline.board"
      >
        {STAGES.map((stage) => {
          const stageDeals = deals.filter((d) => d.stage === stage);
          const totalValue = stageDeals.reduce((sum, d) => sum + d.value, 0);
          const colors = stageColors[stage];
          return (
            <div
              key={stage}
              className="flex flex-col rounded-xl border overflow-hidden flex-shrink-0 w-64"
              style={{ background: colors.bg }}
              data-ocid={`pipeline.column.${stage.toLowerCase().replace(/[^a-z0-9]/g, "")}`}
            >
              {/* Column Header */}
              <div
                className="px-4 py-3 border-b"
                style={{ background: colors.bg }}
              >
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-sm font-semibold">{stage}</h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${colors.badge}`}
                  >
                    {stageDeals.length}
                  </span>
                </div>
                <p
                  className="text-xs font-semibold"
                  style={{ color: colors.header }}
                >
                  ${totalValue.toLocaleString()}
                </p>
              </div>

              {/* Deal Cards */}
              <div className="flex flex-col gap-2.5 p-3 flex-1 min-h-32">
                {stageDeals.length === 0 && (
                  <div
                    className="text-xs text-muted-foreground text-center py-4"
                    data-ocid={`pipeline.${stage.toLowerCase().replace(/[^a-z0-9]/g, "")}.empty_state`}
                  >
                    No deals
                  </div>
                )}
                {stageDeals.map((deal, i) => (
                  <button
                    type="button"
                    key={deal.id}
                    className="rounded-lg border bg-card p-3 shadow-xs cursor-pointer hover:shadow-card transition-shadow w-full text-left"
                    onClick={() => openEdit(deal)}
                    data-ocid={`pipeline.item.${i + 1}`}
                  >
                    <p className="text-xs font-semibold leading-snug mb-1.5 line-clamp-2">
                      {deal.title}
                    </p>
                    <p className="text-[11px] text-muted-foreground mb-2">
                      {deal.company}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <DollarSign
                          className="h-3 w-3"
                          style={{ color: colors.header }}
                        />
                        <span
                          className="text-xs font-bold"
                          style={{ color: colors.header }}
                        >
                          {(deal.value / 1000).toFixed(0)}k
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
                          <Clock className="h-2.5 w-2.5" />
                          {deal.daysInStage}d
                        </div>
                        <Avatar className="h-5 w-5">
                          <AvatarFallback
                            className="text-[9px] font-bold text-white"
                            style={{ background: colors.header }}
                          >
                            {deal.ownerInitials}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Deal Modal */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md" data-ocid="pipeline.add.dialog">
          <DialogHeader>
            <DialogTitle>Add New Deal</DialogTitle>
          </DialogHeader>
          <DealForm form={form} setForm={setForm} />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setAddOpen(false)}
              data-ocid="pipeline.add.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={() => handleSave(false)}
              style={{ background: "oklch(var(--crm-blue))" }}
              className="text-white"
              data-ocid="pipeline.add.submit_button"
            >
              Add Deal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Deal Modal */}
      <Dialog open={!!editDeal} onOpenChange={(o) => !o && setEditDeal(null)}>
        <DialogContent className="max-w-md" data-ocid="pipeline.edit.dialog">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              Edit Deal
              <button
                type="button"
                onClick={() => {
                  setDeleteId(editDeal!.id);
                  setEditDeal(null);
                }}
                className="text-destructive hover:text-destructive/80 text-sm font-normal"
                data-ocid="pipeline.edit.delete_button"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </DialogTitle>
          </DialogHeader>
          <DealForm form={form} setForm={setForm} />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditDeal(null)}
              data-ocid="pipeline.edit.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={() => handleSave(true)}
              style={{ background: "oklch(var(--crm-blue))" }}
              className="text-white"
              data-ocid="pipeline.edit.save_button"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm" data-ocid="pipeline.delete.dialog">
          <DialogHeader>
            <DialogTitle>Remove Deal</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to remove this deal?
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteId(null)}
              data-ocid="pipeline.delete.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteId && handleDelete(deleteId)}
              data-ocid="pipeline.delete.confirm_button"
            >
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DealForm({
  form,
  setForm,
}: {
  form: Omit<Deal, "id" | "createdAt">;
  setForm: React.Dispatch<React.SetStateAction<Omit<Deal, "id" | "createdAt">>>;
}) {
  return (
    <div className="grid grid-cols-2 gap-4 py-2">
      <div className="col-span-2 space-y-1.5">
        <Label className="text-xs">Deal Title *</Label>
        <Input
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          className="h-9 text-sm"
          data-ocid="pipeline.title.input"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Company *</Label>
        <Input
          value={form.company}
          onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
          className="h-9 text-sm"
          data-ocid="pipeline.company.input"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Value ($)</Label>
        <Input
          type="number"
          value={form.value}
          onChange={(e) =>
            setForm((f) => ({ ...f, value: Number(e.target.value) }))
          }
          className="h-9 text-sm"
          data-ocid="pipeline.value.input"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Stage</Label>
        <Select
          value={form.stage}
          onValueChange={(v) =>
            setForm((f) => ({ ...f, stage: v as DealStage }))
          }
        >
          <SelectTrigger
            className="h-9 text-sm"
            data-ocid="pipeline.stage.select"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(
              [
                "Prospecting",
                "Qualification",
                "Proposal",
                "Negotiation",
                "Closed Won",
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
        <Label className="text-xs">Owner</Label>
        <Select
          value={form.owner}
          onValueChange={(v) => setForm((f) => ({ ...f, owner: v }))}
        >
          <SelectTrigger
            className="h-9 text-sm"
            data-ocid="pipeline.owner.select"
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
          onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          className="text-sm resize-none"
          rows={3}
          data-ocid="pipeline.notes.textarea"
        />
      </div>
    </div>
  );
}
