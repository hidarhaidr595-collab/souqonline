import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useRouter } from "@tanstack/react-router";
import {
  ChevronDown,
  Globe,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Search,
  Shield,
  ShoppingBag,
  Store,
  User,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../hooks/use-auth";
import { useI18n } from "../i18n";

// ─── Category Tabs ────────────────────────────────────────────────────────────

const CATEGORIES = [
  { key: "all", icon: "🏪" },
  { key: "electronics", icon: "📱" },
  { key: "clothing", icon: "👗" },
  { key: "food", icon: "🍽️" },
  { key: "real_estate", icon: "🏠" },
] as const;

type CategoryKey = (typeof CATEGORIES)[number]["key"];

interface HeaderProps {
  activeCategory?: CategoryKey;
  onCategoryChange?: (cat: CategoryKey) => void;
  onSearch?: (q: string) => void;
  /** When true, hides the category tabs row */
  hideCategoryTabs?: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function Header({
  activeCategory = "all",
  onCategoryChange,
  onSearch,
  hideCategoryTabs = false,
}: HeaderProps) {
  const { t, lang, setLang, isRTL } = useI18n();
  const { isLoggedIn, role, login, logout } = useAuth();
  const router = useRouter();
  const [searchValue, setSearchValue] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(searchValue);
  };

  const handleNavToBrowse = () => router.navigate({ to: "/" });
  const handleNavToSellerDash = () =>
    router.navigate({ to: "/seller-dashboard" });
  const handleNavToAdmin = () => router.navigate({ to: "/admin" });
  const handleNavToBuyerDash = () =>
    router.navigate({ to: "/buyer-dashboard" });
  const handleNavToSellerReg = () =>
    router.navigate({ to: "/seller-register" });

  return (
    <header
      className="sticky top-0 z-50 bg-card border-b border-border shadow-xs"
      data-ocid="header"
    >
      {/* Top Row */}
      <div className="container flex items-center gap-3 h-16">
        {/* Logo */}
        <button
          type="button"
          onClick={handleNavToBrowse}
          className="flex items-center gap-2 shrink-0 group"
          data-ocid="header.logo_link"
        >
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
            <Store className="w-4 h-4 text-accent-foreground" />
          </div>
          <span className="font-display font-bold text-lg text-foreground group-hover:text-accent transition-colors duration-200">
            {t.marketplaceName}
          </span>
        </button>

        {/* Search */}
        <form
          onSubmit={handleSearch}
          className="flex-1 relative max-w-xl mx-auto"
        >
          <Search
            className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none ${
              isRTL ? "right-3" : "left-3"
            }`}
          />
          <Input
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder={t.searchPlaceholder}
            className={`${isRTL ? "pr-10 text-right" : "pl-10"} bg-background`}
            data-ocid="header.search_input"
          />
        </form>

        {/* Language Toggle */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setLang(lang === "ar" ? "en" : "ar")}
          className="shrink-0 gap-1.5 text-muted-foreground hover:text-foreground"
          data-ocid="header.lang_toggle"
        >
          <Globe className="w-4 h-4" />
          <span className="text-xs font-medium">
            {lang === "ar" ? "EN" : "ع"}
          </span>
        </Button>

        {/* Auth */}
        {isLoggedIn ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0 gap-2"
                data-ocid="header.account_button"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">{t.myAccount}</span>
                <ChevronDown className="w-3 h-3 opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align={isRTL ? "start" : "end"}
              className="w-48"
            >
              {role === "seller" && (
                <DropdownMenuItem
                  onClick={handleNavToSellerDash}
                  data-ocid="header.seller_dash_link"
                >
                  <LayoutDashboard className="w-4 h-4 me-2" />
                  {t.sellerDashboard}
                </DropdownMenuItem>
              )}
              {role === "admin" && (
                <DropdownMenuItem
                  onClick={handleNavToAdmin}
                  data-ocid="header.admin_link"
                >
                  <Shield className="w-4 h-4 me-2" />
                  {t.adminDashboard}
                </DropdownMenuItem>
              )}
              {role === "buyer" && (
                <>
                  <DropdownMenuItem
                    onClick={handleNavToBuyerDash}
                    data-ocid="header.buyer_dash_link"
                  >
                    <ShoppingBag className="w-4 h-4 me-2" />
                    {t.buyerDashboard}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleNavToSellerReg}
                    data-ocid="header.seller_register_link"
                  >
                    <Store className="w-4 h-4 me-2" />
                    {t.registerAsSeller}
                  </DropdownMenuItem>
                </>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={logout}
                className="text-destructive focus:text-destructive"
                data-ocid="header.logout_button"
              >
                <LogOut className="w-4 h-4 me-2" />
                {t.logout}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button
            type="button"
            onClick={login}
            size="sm"
            className="shrink-0 gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
            data-ocid="header.login_button"
          >
            <LogIn className="w-4 h-4" />
            <span className="hidden sm:inline">{t.login}</span>
          </Button>
        )}

        {/* Role Badge */}
        {isLoggedIn && role !== "none" && (
          <Badge
            variant="secondary"
            className="shrink-0 hidden md:flex"
            data-ocid="header.role_badge"
          >
            {role === "admin"
              ? t.admin
              : role === "seller"
                ? t.seller
                : t.buyer}
          </Badge>
        )}
      </div>

      {/* Category Tabs */}
      {!hideCategoryTabs && (
        <div className="border-t border-border bg-card">
          <div className="container">
            <div className="flex items-center gap-1 overflow-x-auto py-1 scrollbar-none">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => onCategoryChange?.(cat.key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
                    activeCategory === cat.key
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                  data-ocid={`header.category.${cat.key}`}
                >
                  <span>{cat.icon}</span>
                  <span>{t[cat.key as keyof typeof t]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
