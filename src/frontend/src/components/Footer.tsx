import { Separator } from "@/components/ui/separator";
import { useNavigate } from "@tanstack/react-router";
import { Store } from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "../i18n";

export function Footer() {
  const { t, isRTL } = useI18n();
  const navigate = useNavigate();
  const year = new Date().getFullYear();
  const hostname = encodeURIComponent(window.location.hostname);
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${hostname}`;

  const links = [
    { label: t.about },
    { label: t.terms },
    { label: t.contact },
    { label: t.privacy },
  ];

  return (
    <footer
      className="bg-card border-t border-border mt-auto"
      data-ocid="footer"
    >
      <div className="container py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
                <Store className="w-4 h-4 text-accent-foreground" />
              </div>
              <span className="font-display font-bold text-base text-foreground">
                {t.marketplaceName}
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {t.footerTagline}
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-col gap-2">
            {links.map((link) => (
              <button
                key={link.label}
                type="button"
                onClick={() => toast(isRTL ? "قريباً" : "Coming soon")}
                className="text-sm text-muted-foreground hover:text-accent transition-colors duration-200 w-fit text-start"
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Categories */}
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              {isRTL ? "الفئات" : "Categories"}
            </p>
            {["electronics", "clothing", "food", "real_estate"].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => navigate({ to: "/" })}
                className="text-sm text-muted-foreground hover:text-accent transition-colors duration-200 w-fit text-start"
                data-ocid={`footer.category.${cat}`}
              >
                {t[cat as keyof typeof t]}
              </button>
            ))}
          </div>
        </div>

        <Separator className="my-6" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>
            © {year} {t.marketplaceName}.{" "}
            {isRTL ? "جميع الحقوق محفوظة" : "All rights reserved"}.
          </span>
          <a
            href={caffeineUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-accent transition-colors duration-200"
            data-ocid="footer.caffeine_link"
          >
            {t.builtWith} ❤️ caffeine.ai
          </a>
        </div>
      </div>
    </footer>
  );
}
