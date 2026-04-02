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
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ChevronDown,
  ChevronRight,
  Pencil,
  Plus,
  ToggleLeft,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  mockDispositions as initialDispositions,
  mockUsers as initialUsers,
} from "../data/mockData";
import type { Disposition, SubDisposition, User, UserRole } from "../types";

export default function Settings() {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [dispositions, setDispositions] =
    useState<Disposition[]>(initialDispositions);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    role: "Agent" as UserRole,
  });
  const [expandedDisp, setExpandedDisp] = useState<string | null>(null);
  const [dispModalOpen, setDispModalOpen] = useState(false);
  const [editingDisp, setEditingDisp] = useState<Disposition | null>(null);
  const [dispForm, setDispForm] = useState({ name: "" });
  const [addSubOpen, setAddSubOpen] = useState<string | null>(null);
  const [subForm, setSubForm] = useState({ name: "" });

  // Users
  function openAddUser() {
    setEditingUser(null);
    setUserForm({ name: "", email: "", role: "Agent" });
    setUserModalOpen(true);
  }

  function openEditUser(user: User) {
    setEditingUser(user);
    setUserForm({ name: user.name, email: user.email, role: user.role });
    setUserModalOpen(true);
  }

  function handleSaveUser() {
    if (!userForm.name || !userForm.email) {
      toast.error("Name and email required");
      return;
    }
    if (editingUser) {
      setUsers((prev) =>
        prev.map((u) => (u.id === editingUser.id ? { ...u, ...userForm } : u)),
      );
      toast.success("User updated");
    } else {
      const initials = userForm.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase();
      setUsers((prev) => [
        { id: `u${Date.now()}`, ...userForm, status: "Active", initials },
        ...prev,
      ]);
      toast.success("User added");
    }
    setUserModalOpen(false);
  }

  function toggleUserStatus(id: string) {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: u.status === "Active" ? "Inactive" : "Active" }
          : u,
      ),
    );
  }

  // Dispositions
  function openEditDisp(disp: Disposition) {
    setEditingDisp(disp);
    setDispForm({ name: disp.name });
    setDispModalOpen(true);
  }

  function handleSaveDisp() {
    if (!dispForm.name) {
      toast.error("Name required");
      return;
    }
    if (editingDisp) {
      setDispositions((prev) =>
        prev.map((d) =>
          d.id === editingDisp.id ? { ...d, name: dispForm.name } : d,
        ),
      );
      toast.success("Disposition updated");
    } else {
      setDispositions((prev) => [
        ...prev,
        {
          id: `disp${Date.now()}`,
          name: dispForm.name,
          active: true,
          subDispositions: [],
        },
      ]);
      toast.success("Disposition added");
    }
    setDispModalOpen(false);
  }

  function toggleDispActive(id: string) {
    setDispositions((prev) =>
      prev.map((d) => (d.id === id ? { ...d, active: !d.active } : d)),
    );
  }

  function deleteDisp(id: string) {
    setDispositions((prev) => prev.filter((d) => d.id !== id));
    toast.success("Disposition removed");
  }

  function addSubDisposition(dispId: string) {
    if (!subForm.name) {
      toast.error("Name required");
      return;
    }
    setDispositions((prev) =>
      prev.map((d) =>
        d.id === dispId
          ? {
              ...d,
              subDispositions: [
                ...d.subDispositions,
                { id: `sd${Date.now()}`, name: subForm.name, active: true },
              ],
            }
          : d,
      ),
    );
    setSubForm({ name: "" });
    setAddSubOpen(null);
    toast.success("Sub-disposition added");
  }

  function toggleSubActive(dispId: string, subId: string) {
    setDispositions((prev) =>
      prev.map((d) =>
        d.id === dispId
          ? {
              ...d,
              subDispositions: d.subDispositions.map((sd) =>
                sd.id === subId ? { ...sd, active: !sd.active } : sd,
              ),
            }
          : d,
      ),
    );
  }

  function deleteSubDisp(dispId: string, subId: string) {
    setDispositions((prev) =>
      prev.map((d) =>
        d.id === dispId
          ? {
              ...d,
              subDispositions: d.subDispositions.filter(
                (sd) => sd.id !== subId,
              ),
            }
          : d,
      ),
    );
    toast.success("Sub-disposition removed");
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Manage users, dispositions, and system configuration
        </p>
      </div>

      <Tabs defaultValue="users" data-ocid="settings.tabs">
        <TabsList className="h-9">
          <TabsTrigger
            value="users"
            className="text-xs"
            data-ocid="settings.users.tab"
          >
            Users
          </TabsTrigger>
          <TabsTrigger
            value="dispositions"
            className="text-xs"
            data-ocid="settings.dispositions.tab"
          >
            Dispositions
          </TabsTrigger>
          <TabsTrigger
            value="general"
            className="text-xs"
            data-ocid="settings.general.tab"
          >
            General
          </TabsTrigger>
        </TabsList>

        {/* Users Tab */}
        <TabsContent value="users" className="mt-4">
          <div className="flex justify-end mb-4">
            <Button
              onClick={openAddUser}
              style={{ background: "oklch(var(--crm-blue))" }}
              className="text-white text-sm"
              data-ocid="settings.users.add_button"
            >
              <Plus className="mr-1.5 h-4 w-4" /> Add User
            </Button>
          </div>
          <div
            className="rounded-xl border bg-card shadow-card overflow-hidden"
            data-ocid="settings.users.table"
          >
            <table className="w-full text-xs">
              <thead>
                <tr
                  className="border-b"
                  style={{ background: "oklch(0.97 0.005 234)" }}
                >
                  {["Name", "Email", "Role", "Status", "Actions"].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left font-semibold text-muted-foreground"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {users.map((user, i) => (
                  <tr
                    key={user.id}
                    className="hover:bg-accent/30 transition-colors"
                    data-ocid={`settings.users.item.${i + 1}`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white flex-shrink-0"
                          style={{ background: "oklch(var(--crm-blue))" }}
                        >
                          {user.initials}
                        </div>
                        <span className="font-medium">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {user.email}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                          user.role === "Admin"
                            ? "bg-purple-100 text-purple-700"
                            : user.role === "Manager"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-secondary text-muted-foreground"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={user.status === "Active"}
                          onCheckedChange={() => toggleUserStatus(user.id)}
                          data-ocid={`settings.users.toggle.${i + 1}`}
                        />
                        <span
                          className={
                            user.status === "Active"
                              ? "text-green-700"
                              : "text-muted-foreground"
                          }
                        >
                          {user.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => openEditUser(user)}
                        className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent"
                        data-ocid={`settings.users.edit_button.${i + 1}`}
                      >
                        <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* Dispositions Tab */}
        <TabsContent value="dispositions" className="mt-4">
          <div className="flex justify-end mb-4">
            <Button
              onClick={() => {
                setEditingDisp(null);
                setDispForm({ name: "" });
                setDispModalOpen(true);
              }}
              style={{ background: "oklch(var(--crm-blue))" }}
              className="text-white text-sm"
              data-ocid="settings.dispositions.add_button"
            >
              <Plus className="mr-1.5 h-4 w-4" /> Add Disposition
            </Button>
          </div>
          <div className="space-y-2" data-ocid="settings.dispositions.list">
            {dispositions.map((disp, i) => (
              <div
                key={disp.id}
                className="rounded-xl border bg-card shadow-card overflow-hidden"
                data-ocid={`settings.dispositions.item.${i + 1}`}
              >
                {/* Disposition Header */}
                <button
                  type="button"
                  className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-accent/30 transition-colors w-full text-left"
                  onClick={() =>
                    setExpandedDisp(expandedDisp === disp.id ? null : disp.id)
                  }
                >
                  {expandedDisp === disp.id ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  )}
                  <span
                    className={`text-sm font-semibold flex-1 ${!disp.active ? "line-through text-muted-foreground" : ""}`}
                  >
                    {disp.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {disp.subDispositions.length} sub
                  </span>
                  <div
                    className="flex items-center gap-2"
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                  >
                    <Switch
                      checked={disp.active}
                      onCheckedChange={() => toggleDispActive(disp.id)}
                      data-ocid={`settings.dispositions.toggle.${i + 1}`}
                    />
                    <button
                      type="button"
                      onClick={() => openEditDisp(disp)}
                      className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent"
                      data-ocid={`settings.dispositions.edit_button.${i + 1}`}
                    >
                      <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteDisp(disp.id)}
                      className="flex h-7 w-7 items-center justify-center rounded hover:bg-red-50"
                      data-ocid={`settings.dispositions.delete_button.${i + 1}`}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                  </div>
                </button>

                {/* Sub-dispositions */}
                {expandedDisp === disp.id && (
                  <div className="border-t bg-secondary/30 px-4 py-3 space-y-2">
                    {disp.subDispositions.map((sub) => (
                      <div
                        key={sub.id}
                        className="flex items-center gap-3 rounded-lg border bg-card px-3 py-2.5"
                      >
                        <span
                          className={`text-xs font-medium flex-1 ${!sub.active ? "line-through text-muted-foreground" : ""}`}
                        >
                          {sub.name}
                        </span>
                        <Switch
                          checked={sub.active}
                          onCheckedChange={() =>
                            toggleSubActive(disp.id, sub.id)
                          }
                          className="scale-75"
                        />
                        <button
                          type="button"
                          onClick={() => deleteSubDisp(disp.id, sub.id)}
                          className="flex h-6 w-6 items-center justify-center rounded hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3 text-muted-foreground" />
                        </button>
                      </div>
                    ))}
                    {addSubOpen === disp.id ? (
                      <div className="flex gap-2">
                        <Input
                          value={subForm.name}
                          onChange={(e) => setSubForm({ name: e.target.value })}
                          onKeyDown={(e) =>
                            e.key === "Enter" && addSubDisposition(disp.id)
                          }
                          placeholder="Sub-disposition name"
                          className="h-8 text-xs flex-1"
                          autoFocus
                          data-ocid="settings.subdisposition.input"
                        />
                        <Button
                          size="sm"
                          className="h-8 text-xs text-white"
                          style={{ background: "oklch(var(--crm-blue))" }}
                          onClick={() => addSubDisposition(disp.id)}
                          data-ocid="settings.subdisposition.save_button"
                        >
                          Add
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 text-xs"
                          onClick={() => setAddSubOpen(null)}
                          data-ocid="settings.subdisposition.cancel_button"
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setAddSubOpen(disp.id);
                          setSubForm({ name: "" });
                        }}
                        className="flex items-center gap-1.5 text-xs font-medium hover:underline"
                        style={{ color: "oklch(var(--crm-blue))" }}
                        data-ocid={`settings.dispositions.add_sub_button.${i + 1}`}
                      >
                        <Plus className="h-3.5 w-3.5" /> Add sub-disposition
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </TabsContent>

        {/* General Tab */}
        <TabsContent value="general" className="mt-4">
          <div className="max-w-lg space-y-6">
            <div className="rounded-xl border bg-card shadow-card p-6 space-y-4">
              <h3 className="text-sm font-semibold">Company Settings</h3>
              <div className="space-y-1.5">
                <Label className="text-xs">Company Name</Label>
                <Input
                  defaultValue="NexusCRM Inc."
                  className="h-9 text-sm"
                  readOnly
                  data-ocid="settings.company_name.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Timezone</Label>
                <Input
                  defaultValue="America/New_York (UTC-5)"
                  className="h-9 text-sm"
                  readOnly
                  data-ocid="settings.timezone.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Currency</Label>
                <Input
                  defaultValue="USD ($)"
                  className="h-9 text-sm"
                  readOnly
                  data-ocid="settings.currency.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Language</Label>
                <Input
                  defaultValue="English (US)"
                  className="h-9 text-sm"
                  readOnly
                  data-ocid="settings.language.input"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Contact your administrator to update these settings.
              </p>
            </div>
            <div className="rounded-xl border bg-card shadow-card p-6 space-y-4">
              <h3 className="text-sm font-semibold">
                Notification Preferences
              </h3>
              <div className="space-y-3">
                {[
                  { label: "Email notifications for new leads", default: true },
                  {
                    label: "Push notifications for overdue follow-ups",
                    default: true,
                  },
                  { label: "Daily performance digest", default: false },
                  { label: "Deal status change alerts", default: true },
                ].map((pref) => (
                  <div
                    key={pref.label}
                    className="flex items-center justify-between"
                  >
                    <span className="text-xs text-muted-foreground">
                      {pref.label}
                    </span>
                    <Switch defaultChecked={pref.default} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* User Modal */}
      <Dialog open={userModalOpen} onOpenChange={setUserModalOpen}>
        <DialogContent className="max-w-md" data-ocid="settings.users.dialog">
          <DialogHeader>
            <DialogTitle>{editingUser ? "Edit User" : "Add User"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Full Name *</Label>
              <Input
                value={userForm.name}
                onChange={(e) =>
                  setUserForm((f) => ({ ...f, name: e.target.value }))
                }
                className="h-9 text-sm"
                data-ocid="settings.users.name.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Email *</Label>
              <Input
                value={userForm.email}
                onChange={(e) =>
                  setUserForm((f) => ({ ...f, email: e.target.value }))
                }
                className="h-9 text-sm"
                data-ocid="settings.users.email.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Role</Label>
              <Select
                value={userForm.role}
                onValueChange={(v) =>
                  setUserForm((f) => ({ ...f, role: v as UserRole }))
                }
              >
                <SelectTrigger
                  className="h-9 text-sm"
                  data-ocid="settings.users.role.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["Admin", "Manager", "Agent"] as const).map((r) => (
                    <SelectItem key={r} value={r} className="text-sm">
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setUserModalOpen(false)}
              data-ocid="settings.users.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveUser}
              style={{ background: "oklch(var(--crm-blue))" }}
              className="text-white"
              data-ocid="settings.users.submit_button"
            >
              {editingUser ? "Save Changes" : "Add User"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Disposition Modal */}
      <Dialog open={dispModalOpen} onOpenChange={setDispModalOpen}>
        <DialogContent
          className="max-w-sm"
          data-ocid="settings.dispositions.dialog"
        >
          <DialogHeader>
            <DialogTitle>
              {editingDisp ? "Edit Disposition" : "Add Disposition"}
            </DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <Label className="text-xs">Name *</Label>
            <Input
              value={dispForm.name}
              onChange={(e) => setDispForm({ name: e.target.value })}
              className="h-9 text-sm mt-1.5"
              data-ocid="settings.dispositions.name.input"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDispModalOpen(false)}
              data-ocid="settings.dispositions.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveDisp}
              style={{ background: "oklch(var(--crm-blue))" }}
              className="text-white"
              data-ocid="settings.dispositions.submit_button"
            >
              {editingDisp ? "Save" : "Add"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
