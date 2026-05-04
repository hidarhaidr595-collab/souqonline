import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";

type CategoryKey = "all" | "clothing" | "food" | "electronics" | "real_estate";

interface LayoutProps {
  children: ReactNode;
  activeCategory?: CategoryKey;
  onCategoryChange?: (cat: CategoryKey) => void;
  onSearch?: (q: string) => void;
  /** When true, hides the category tabs row (for dashboard/admin pages) */
  hideCategoryTabs?: boolean;
  /** When true, hides the footer (for focused full-height pages) */
  hideFooter?: boolean;
}

export function Layout({
  children,
  activeCategory,
  onCategoryChange,
  onSearch,
  hideCategoryTabs,
  hideFooter,
}: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header
        activeCategory={activeCategory}
        onCategoryChange={onCategoryChange}
        onSearch={onSearch}
        hideCategoryTabs={hideCategoryTabs}
      />
      <main className="flex-1">{children}</main>
      {!hideFooter && <Footer />}
    </div>
  );
}
