import { Skeleton } from "@/components/ui/skeleton";
import {
  Link,
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Toaster } from "sonner";
import { Layout } from "./components/Layout";
import { AuthProvider } from "./hooks/use-auth";
import { I18nProvider } from "./i18n";
import { AdminPage } from "./pages/AdminPage";
import { BrowsePage } from "./pages/BrowsePage";
import { BuyerDashboardPage } from "./pages/BuyerDashboardPage";
import { BuyerRegisterPage } from "./pages/BuyerRegisterPage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import SellerDashboardPageReal from "./pages/SellerDashboardPage";
import SellerRegisterPageReal from "./pages/SellerRegisterPage";

function SellerRegisterPage() {
  return <SellerRegisterPageReal />;
}

function SellerDashboardPage() {
  return <SellerDashboardPageReal />;
}

function AdminDashboardPage() {
  return <AdminPage />;
}

function NotFoundPage() {
  return (
    <Layout>
      <div
        className="container flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center"
        data-ocid="not_found.page"
      >
        <p className="text-6xl">404</p>
        <p className="text-xl text-muted-foreground">الصفحة غير موجودة</p>
        <Link to="/" className="text-accent hover:underline">
          العودة للرئيسية
        </Link>
      </div>
    </Layout>
  );
}

// ─── Routes ────────────────────────────────────────────────────────────────────

const rootRoute = createRootRoute({
  component: () => <Outlet />,
  notFoundComponent: NotFoundPage,
});

const browseRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: BrowsePage,
});

const productDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/product/$id",
  component: ProductDetailPage,
});

const sellerRegisterRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/seller-register",
  component: SellerRegisterPage,
});

const sellerDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/seller-dashboard",
  component: SellerDashboardPage,
});

const buyerRegisterRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/buyer-register",
  component: BuyerRegisterPage,
});

const buyerDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/buyer-dashboard",
  component: BuyerDashboardPage,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminDashboardPage,
});

const routeTree = rootRoute.addChildren([
  browseRoute,
  productDetailRoute,
  sellerRegisterRoute,
  sellerDashboardRoute,
  adminRoute,
  buyerRegisterRoute,
  buyerDashboardRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

// ─── App ───────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <RouterProvider router={router} />
        <Toaster
          position="top-center"
          richColors
          toastOptions={{
            duration: 4500,
          }}
        />
      </AuthProvider>
    </I18nProvider>
  );
}
