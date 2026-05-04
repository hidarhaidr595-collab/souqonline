import { useAdminAuth } from "@/hooks/use-auth";
import { useI18n } from "@/i18n";
import { Menu, X } from "lucide-react";

interface HeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export function Header({ sidebarOpen, onToggleSidebar }: HeaderProps) {
  const { t } = useI18n();
  const { principalId } = useAdminAuth();

  return (
    <header
      className="bg-card border-b border-border shadow-subtle h-14 flex items-center px-4 gap-4 sticky top-0 z-10"
      data-ocid="admin.header"
    >
      <button
        type="button"
        onClick={onToggleSidebar}
        data-ocid="admin.sidebar_toggle"
        className="lg:hidden p-2 rounded-md hover:bg-muted transition-smooth"
        aria-label="Toggle sidebar"
      >
        {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      <div className="flex-1">
        <p className="text-sm font-semibold text-foreground">{t.appName}</p>
      </div>

      {principalId && (
        <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-mono">
            {principalId.slice(0, 10)}...{principalId.slice(-4)}
          </span>
        </div>
      )}
    </header>
  );
}
