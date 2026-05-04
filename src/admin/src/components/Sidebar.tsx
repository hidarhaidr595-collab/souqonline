import { useAdminAuth } from "@/hooks/use-auth";
import { useI18n } from "@/i18n";
import type { NavSection } from "@/types";
import {
  BarChart3,
  FileCheck,
  Globe,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  Shield,
  ShoppingBag,
  Users,
  Wallet,
} from "lucide-react";

interface SidebarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
}

const navItems: {
  id: NavSection;
  icon: React.ComponentType<{ className?: string }>;
  labelKey: string;
}[] = [
  { id: "overview", icon: LayoutDashboard, labelKey: "overview" },
  { id: "seller-requests", icon: Users, labelKey: "sellerRequests" },
  { id: "buyer-requests", icon: Shield, labelKey: "buyerRequests" },
  { id: "payment-receipts", icon: FileCheck, labelKey: "paymentReceipts" },
  { id: "sellers", icon: ShoppingBag, labelKey: "allSellers" },
  { id: "products", icon: Package, labelKey: "allProducts" },
  { id: "subscriptions", icon: Wallet, labelKey: "subscriptions" },
  { id: "settings", icon: Settings, labelKey: "settings" },
  { id: "admin-roles", icon: BarChart3, labelKey: "adminRoles" },
];

export function Sidebar({ activeSection, onNavigate }: SidebarProps) {
  const { t, lang, setLang } = useI18n();
  const { logout, adminRole } = useAdminAuth();

  return (
    <aside
      className="w-64 bg-sidebar flex flex-col h-screen sticky top-0 shadow-elevated"
      data-ocid="admin.sidebar"
    >
      {/* Logo */}
      <div className="px-5 py-5 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center">
            <Globe className="w-4 h-4 text-sidebar-primary-foreground" />
          </div>
          <div>
            <p className="text-sidebar-foreground font-display font-bold text-sm leading-tight">
              SouqOnline
            </p>
            <p className="text-sidebar-accent-foreground text-xs">
              {lang === "ar" ? "لوحة الإدارة" : "Admin Panel"}
            </p>
          </div>
        </div>
      </div>

      {/* Role Badge */}
      <div className="px-4 py-3 border-b border-sidebar-border">
        <RoleBadge role={adminRole} />
      </div>

      {/* Nav Items */}
      <nav className="flex-1 overflow-y-auto py-3 px-2" data-ocid="admin.nav">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            data-ocid={`admin.nav.${item.id}`}
            className={[
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-smooth mb-0.5",
              activeSection === item.id
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            ].join(" ")}
          >
            <item.icon className="w-4 h-4 shrink-0" />
            <span>{t[item.labelKey]}</span>
          </button>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="border-t border-sidebar-border p-3 space-y-1">
        <button
          type="button"
          onClick={() => setLang(lang === "ar" ? "en" : "ar")}
          data-ocid="admin.lang_toggle"
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-sidebar-foreground hover:bg-sidebar-accent transition-smooth"
        >
          <Globe className="w-4 h-4" />
          <span>{lang === "ar" ? t.switchToEnglish : t.switchToArabic}</span>
        </button>
        <button
          type="button"
          onClick={logout}
          data-ocid="admin.logout_button"
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-sidebar-foreground hover:bg-destructive/20 hover:text-destructive transition-smooth"
        >
          <LogOut className="w-4 h-4" />
          <span>{t.logout}</span>
        </button>
      </div>
    </aside>
  );
}

function RoleBadge({ role }: { role: string }) {
  const { t } = useI18n();
  const roleLabels: Record<string, string> = {
    SuperAdmin: t.superAdmin,
    Moderator: t.moderator,
    FinanceAdmin: t.financeAdmin,
    none: "-",
  };
  const roleColors: Record<string, string> = {
    SuperAdmin: "bg-primary/20 text-sidebar-primary",
    Moderator: "bg-warning/20 text-warning",
    FinanceAdmin: "bg-success/20 text-success",
    none: "bg-muted text-muted-foreground",
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${
        roleColors[role] ?? roleColors.none
      }`}
    >
      {roleLabels[role] ?? role}
    </span>
  );
}
