import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  BarChart3,
  BookOpen,
  Calendar,
  Contact2,
  FileText,
  GitBranch,
  LayoutDashboard,
  Phone,
  Search,
  Settings,
  Users,
  Zap,
} from "lucide-react";
import type { Page } from "../../App";

const navItems: {
  page: Page;
  icon: React.FC<{ className?: string; style?: React.CSSProperties }>;
  label: string;
}[] = [
  { page: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { page: "leads", icon: Users, label: "Leads" },
  { page: "contacts", icon: Contact2, label: "Contacts" },
  { page: "pipeline", icon: GitBranch, label: "Pipeline" },
  { page: "calls", icon: Phone, label: "Calls" },
  { page: "followups", icon: Calendar, label: "Follow-ups" },
  { page: "documents", icon: FileText, label: "Documents" },
  { page: "training", icon: BookOpen, label: "Training" },
  { page: "reports", icon: BarChart3, label: "Reports" },
  { page: "settings", icon: Settings, label: "Settings" },
];

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export default function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  return (
    <aside
      className="flex h-full w-60 flex-col flex-shrink-0 overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, oklch(0.14 0.05 254) 0%, oklch(0.19 0.05 252) 100%)",
        borderRight: "1px solid oklch(0.25 0.04 252)",
      }}
    >
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-5 py-5">
        <div
          className="flex h-8 w-8 items-center justify-center rounded-lg flex-shrink-0"
          style={{
            background: "oklch(var(--crm-blue))",
            boxShadow: "0 0 0 2px oklch(0.52 0.18 258 / 0.3)",
          }}
        >
          <Zap className="h-4 w-4 text-white" />
        </div>
        <span className="text-[17px] font-bold tracking-tight text-white">
          NexusCRM
        </span>
      </div>

      {/* Search */}
      <div className="px-4 pb-4">
        <div className="relative">
          <Search
            className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
            style={{ color: "oklch(0.55 0.02 240)" }}
          />
          <Input
            placeholder="Search..."
            className="h-8 pl-8 text-xs border-0"
            style={{
              background: "oklch(0.22 0.04 252)",
              color: "oklch(0.88 0.015 234)",
              caretColor: "white",
            }}
            data-ocid="sidebar.search_input"
          />
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 pb-4">
        {navItems.map((item) => {
          const isActive = currentPage === item.page;
          return (
            <button
              type="button"
              key={item.page}
              onClick={() => onNavigate(item.page)}
              data-ocid={`sidebar.${item.label.toLowerCase().replace(/[^a-z0-9]/g, "")}.link`}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all w-full text-left",
              )}
              style={{
                color: isActive ? "white" : "oklch(0.65 0.02 240)",
                background: isActive ? "oklch(0.52 0.18 258)" : "transparent",
              }}
            >
              <item.icon
                className="h-4 w-4 flex-shrink-0"
                style={{ color: isActive ? "white" : "oklch(0.55 0.02 240)" }}
              />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div
        className="border-t px-4 py-4"
        style={{ borderColor: "oklch(0.25 0.04 252)" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white flex-shrink-0"
            style={{ background: "oklch(var(--crm-blue))" }}
          >
            SJ
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">
              Sarah Johnson
            </p>
            <p
              className="text-[11px]"
              style={{ color: "oklch(0.55 0.02 240)" }}
            >
              Admin
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
