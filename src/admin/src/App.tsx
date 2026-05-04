import { AdminAuthProvider, useAdminAuth } from "@/hooks/use-auth";
import { NavigationProvider, useNavigation } from "@/hooks/use-navigation";
import { I18nProvider } from "@/i18n";
import type { NavSection } from "@/types";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Toaster } from "sonner";
import { Layout } from "./components/Layout";
import { AdminRolesPage } from "./pages/AdminRolesPage";
import { BuyerRequestsPage } from "./pages/BuyerRequestsPage";
import { LoginPage } from "./pages/LoginPage";
import { OverviewPage } from "./pages/OverviewPage";
import { PaymentReceiptsPage } from "./pages/PaymentReceiptsPage";
import { ProductsPage } from "./pages/ProductsPage";
import { SellerRequestsPage } from "./pages/SellerRequestsPage";
import { SellersPage } from "./pages/SellersPage";
import { SettingsPage } from "./pages/SettingsPage";
import { SubscriptionsPage } from "./pages/SubscriptionsPage";

const queryClient = new QueryClient();

export default function App() {
  return (
    <I18nProvider>
      <QueryClientProvider client={queryClient}>
        <AdminAuthProvider>
          <NavigationProvider>
            <AdminApp />
            <Toaster
              position="top-center"
              richColors
              toastOptions={{ duration: 4500 }}
            />
          </NavigationProvider>
        </AdminAuthProvider>
      </QueryClientProvider>
    </I18nProvider>
  );
}

function AdminApp() {
  const { isLoggedIn, isLoading } = useAdminAuth();
  const { activeSection, navigate } = useNavigation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isLoggedIn) {
    return <LoginPage />;
  }

  const renderPage = () => {
    switch (activeSection) {
      case "overview":
        return <OverviewPage />;
      case "seller-requests":
        return <SellerRequestsPage />;
      case "buyer-requests":
        return <BuyerRequestsPage />;
      case "payment-receipts":
        return <PaymentReceiptsPage />;
      case "sellers":
        return <SellersPage />;
      case "products":
        return <ProductsPage />;
      case "subscriptions":
        return <SubscriptionsPage />;
      case "settings":
        return <SettingsPage />;
      case "admin-roles":
        return <AdminRolesPage />;
      default:
        return <OverviewPage />;
    }
  };

  return (
    <Layout activeSection={activeSection} onNavigate={navigate}>
      {renderPage()}
    </Layout>
  );
}
