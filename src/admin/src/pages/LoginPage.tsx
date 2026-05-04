import { useAdminAuth } from "@/hooks/use-auth";
import { useI18n } from "@/i18n";
import { Globe, Lock, Shield } from "lucide-react";

export function LoginPage() {
  const { login, isLoading } = useAdminAuth();
  const { t, lang, setLang } = useI18n();

  return (
    <div
      className="min-h-screen bg-background flex items-center justify-center p-4"
      data-ocid="admin.login.page"
    >
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 mb-4">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            SouqOnline
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {lang === "ar" ? "لوحة الإدارة" : "Admin Dashboard"}
          </p>
        </div>

        {/* Card */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-elevated">
          <div className="flex items-center gap-3 mb-6 p-3 rounded-lg bg-muted/50">
            <Lock className="w-4 h-4 text-muted-foreground shrink-0" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              {lang === "ar"
                ? "هذه منطقة محظورة. يجب تسجيل الدخول بصلاحيات إدارية."
                : "Restricted area. Administrative credentials required."}
            </p>
          </div>

          <button
            type="button"
            onClick={login}
            disabled={isLoading}
            data-ocid="admin.login.button"
            className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-lg py-3 px-4 font-medium text-sm hover:opacity-90 disabled:opacity-50 transition-smooth"
          >
            <Globe className="w-4 h-4" />
            {isLoading ? t.loading : t.login}
          </button>
        </div>

        {/* Lang toggle */}
        <div className="text-center mt-4">
          <button
            type="button"
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            data-ocid="admin.login.lang_toggle"
            className="text-xs text-muted-foreground hover:text-foreground transition-smooth"
          >
            {lang === "ar" ? t.switchToEnglish : t.switchToArabic}
          </button>
        </div>
      </div>
    </div>
  );
}
