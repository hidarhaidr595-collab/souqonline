import { useAdminAuth } from "@/hooks/use-auth";
import { useI18n } from "@/i18n";
import type { NavSection } from "@/types";
import { useState } from "react";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

interface LayoutProps {
  children: React.ReactNode;
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
}

export function Layout({ children, activeSection, onNavigate }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isRTL } = useI18n();
  const { isLoggedIn } = useAdminAuth();

  if (!isLoggedIn) return <>{children}</>;

  return (
    <div
      className="flex h-screen overflow-hidden bg-background"
      dir={isRTL ? "rtl" : "ltr"}
    >
      {/* Desktop sidebar */}
      <div className="hidden lg:block shrink-0">
        <Sidebar
          activeSection={activeSection}
          onNavigate={(s) => {
            onNavigate(s);
          }}
        />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 flex"
          onClick={() => setSidebarOpen(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setSidebarOpen(false);
          }}
        >
          <div className="fixed inset-0 bg-foreground/40" />
          <div
            className="relative z-50 sidebar-animate"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <Sidebar
              activeSection={activeSection}
              onNavigate={(s) => {
                onNavigate(s);
                setSidebarOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((v) => !v)}
        />
        <main className="flex-1 overflow-y-auto bg-background p-6">
          {children}
        </main>
        <footer className="bg-muted/40 border-t border-border px-6 py-3 text-xs text-muted-foreground flex items-center justify-between">
          <span>&copy; {new Date().getFullYear()} SouqOnline Admin</span>
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground transition-smooth"
          >
            Built with caffeine.ai
          </a>
        </footer>
      </div>
    </div>
  );
}
