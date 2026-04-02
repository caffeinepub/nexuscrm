import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Bell, ChevronDown, HelpCircle } from "lucide-react";

export default function Header() {
  return (
    <header className="flex h-14 items-center justify-between border-b bg-card px-6 flex-shrink-0">
      <div />
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          data-ocid="header.help_button"
        >
          <HelpCircle className="h-4 w-4 text-muted-foreground" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="relative h-8 w-8"
          data-ocid="header.notifications_button"
        >
          <Bell className="h-4 w-4 text-muted-foreground" />
          <span
            className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full"
            style={{ background: "oklch(var(--crm-red))" }}
          />
        </Button>
        <div className="h-6 w-px bg-border" />
        <button
          type="button"
          className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-accent transition-colors"
          data-ocid="header.user_menu_button"
        >
          <Avatar className="h-7 w-7">
            <AvatarFallback
              className="text-[11px] font-bold text-white"
              style={{ background: "oklch(var(--crm-blue))" }}
            >
              SJ
            </AvatarFallback>
          </Avatar>
          <div className="text-left">
            <p className="text-xs font-semibold leading-none">Sarah Johnson</p>
            <p className="text-[11px] text-muted-foreground">Admin</p>
          </div>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
      </div>
    </header>
  );
}
