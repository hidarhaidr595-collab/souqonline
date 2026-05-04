import { type ReactNode, createContext, useContext, useState } from "react";

export type Language = "ar" | "en";
export type Translations = Record<string, string>;

const arTranslations = {
  // App
  appName: "سوق أونلاين - لوحة الإدارة",
  login: "تسجيل الدخول",
  logout: "تسجيل الخروج",
  loading: "جارٍ التحميل...",
  error: "حدث خطأ",
  success: "تمت العملية بنجاح",
  save: "حفظ",
  cancel: "إلغاء",
  confirm: "تأكيد",
  close: "إغلاق",
  delete: "حذف",
  edit: "تعديل",
  actions: "الإجراءات",
  status: "الحالة",
  date: "التاريخ",
  name: "الاسم",
  notes: "ملاحظات",
  switchToEnglish: "English",
  switchToArabic: "العربية",
  loginRequired: "يجب تسجيل الدخول للمتابعة",
  unauthorized: "غير مصرح لك بالوصول",
  // Navigation
  overview: "نظرة عامة",
  sellerRequests: "طلبات البائعين",
  buyerRequests: "طلبات الزبائن",
  paymentReceipts: "إيصالات الدفع",
  allSellers: "البائعون",
  allProducts: "المنتجات",
  subscriptions: "الاشتراكات",
  settings: "الإعدادات",
  adminRoles: "أدوار الإدارة",
  // Status labels
  pending: "قيد الانتظار",
  approved: "مقبول",
  rejected: "مرفوض",
  active: "نشط",
  expired: "منتهي",
  verified: "موثق",
  // Actions
  approve: "قبول",
  reject: "رفض",
  deactivate: "إيقاف",
  activate: "تفعيل",
  feature: "تمييز",
  unfeature: "إلغاء التمييز",
  viewDetails: "عرض التفاصيل",
  viewImage: "عرض الصورة",
  adminNotes: "ملاحظات المدير",
  // Seller Requests
  sellerRequestsDesc: "مراجعة وإدارة طلبات انضمام البائعين",
  fullName: "الاسم الكامل",
  storeName: "اسم المتجر",
  phoneNumber: "رقم الهاتف",
  submittedAt: "تاريخ التقديم",
  reviewedAt: "تاريخ المراجعة",
  idFront: "الهوية (أمامية)",
  idBack: "الهوية (خلفية)",
  description: "الوصف",
  businessDetails: "تفاصيل العمل",
  contactInfo: "معلومات التواصل",
  // Payment Receipts
  paymentReceiptsDesc: "مراجعة إيصالات الدفع من البائعين",
  receiptImage: "صورة الإيصال",
  seller: "البائع",
  category: "الفئة",
  // Categories
  clothing: "الملابس",
  food: "الطعام",
  electronics: "الإلكترونيات",
  realEstate: "العقارات",
  // Buyer KYC
  buyerRequestsDesc: "مراجعة طلبات التحقق من هوية الزبائن",
  kycStatus: "حالة التحقق",
  // Settings
  settingsDesc: "إدارة رسوم المنصة وطرق الدفع",
  categoryFees: "رسوم حسب الفئة",
  paymentMethods: "طرق الدفع للبائعين",
  platformFeeDescription: "وصف رسوم المنصة",
  addPaymentMethod: "إضافة طريقة دفع",
  removePaymentMethod: "حذف",
  feeAmount: "مبلغ الرسوم (ICP)",
  // Overview stats
  totalSellers: "إجمالي البائعين",
  pendingSellers: "طلبات معلقة",
  totalBuyers: "إجمالي الزبائن",
  pendingBuyers: "تحقق معلق",
  pendingReceipts: "إيصالات معلقة",
  activeSubscriptions: "اشتراكات نشطة",
  totalProducts: "إجمالي المنتجات",
  // Admin Roles
  adminRolesDesc: "إدارة صلاحيات مدراء المنصة",
  superAdmin: "مدير عام",
  moderator: "مشرف",
  financeAdmin: "مدير مالي",
  principalId: "معرف Principal",
  assignedAt: "تاريخ التعيين",
  addAdmin: "إضافة مدير",
  removeAdmin: "إزالة",
  role: "الدور",
  // Products
  allProductsDesc: "إدارة منتجات البائعين",
  productTitle: "العنوان",
  price: "السعر",
  currency: "ICP",
  featured: "مميز",
  hidden: "مخفي",
  deleted: "محذوف",
  deleteProduct: "حذف المنتج",
  // Subscriptions
  subscriptionsDesc: "إدارة اشتراكات البائعين",
  renewalDate: "تاريخ التجديد",
  renewSubscription: "تجديد الاشتراك",
  // User Management
  userManagement: "إدارة المستخدمين",
  userManagementDesc: "إدارة البائعين والزبائن وأدوار المشرفين",
  sellersTab: "البائعون",
  buyersTab: "الزبائن",
  searchSellers: "البحث بالاسم أو الهاتف أو المتجر...",
  searchBuyers: "البحث بالاسم أو الهاتف...",
  subscriptionStatus: "حالة الاشتراك",
  inactive: "غير نشط",
  noSubscription: "لا يوجد اشتراك",
} as const;

const enTranslations: Translations = {
  appName: "SouqOnline - Admin Dashboard",
  login: "Login",
  logout: "Logout",
  loading: "Loading...",
  error: "An error occurred",
  success: "Operation successful",
  save: "Save",
  cancel: "Cancel",
  confirm: "Confirm",
  close: "Close",
  delete: "Delete",
  edit: "Edit",
  actions: "Actions",
  status: "Status",
  date: "Date",
  name: "Name",
  notes: "Notes",
  switchToEnglish: "English",
  switchToArabic: "العربية",
  loginRequired: "Login required to continue",
  unauthorized: "You are not authorized to access this area",
  overview: "Overview",
  sellerRequests: "Seller Requests",
  buyerRequests: "Buyer KYC",
  paymentReceipts: "Payment Receipts",
  allSellers: "Sellers",
  allProducts: "Products",
  subscriptions: "Subscriptions",
  settings: "Settings",
  adminRoles: "Admin Roles",
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  active: "Active",
  expired: "Expired",
  verified: "Verified",
  approve: "Approve",
  reject: "Reject",
  deactivate: "Deactivate",
  activate: "Activate",
  feature: "Feature",
  unfeature: "Unfeature",
  viewDetails: "View Details",
  viewImage: "View Image",
  adminNotes: "Admin Notes",
  sellerRequestsDesc: "Review and manage seller join requests",
  fullName: "Full Name",
  storeName: "Store Name",
  phoneNumber: "Phone Number",
  submittedAt: "Submitted At",
  reviewedAt: "Reviewed At",
  idFront: "ID (Front)",
  idBack: "ID (Back)",
  description: "Description",
  businessDetails: "Business Details",
  contactInfo: "Contact Info",
  paymentReceiptsDesc: "Review payment receipts from sellers",
  receiptImage: "Receipt Image",
  seller: "Seller",
  category: "Category",
  clothing: "Clothing",
  food: "Food",
  electronics: "Electronics",
  realEstate: "Real Estate",
  buyerRequestsDesc: "Review buyer identity verification requests",
  kycStatus: "KYC Status",
  settingsDesc: "Manage platform fees and payment methods",
  categoryFees: "Category Fees",
  paymentMethods: "Seller Payment Methods",
  platformFeeDescription: "Platform Fee Description",
  addPaymentMethod: "Add Payment Method",
  removePaymentMethod: "Remove",
  feeAmount: "Fee Amount (ICP)",
  totalSellers: "Total Sellers",
  pendingSellers: "Pending Requests",
  totalBuyers: "Total Buyers",
  pendingBuyers: "Pending KYC",
  pendingReceipts: "Pending Receipts",
  activeSubscriptions: "Active Subscriptions",
  totalProducts: "Total Products",
  adminRolesDesc: "Manage platform admin roles and permissions",
  superAdmin: "Super Admin",
  moderator: "Moderator",
  financeAdmin: "Finance Admin",
  principalId: "Principal ID",
  assignedAt: "Assigned At",
  addAdmin: "Add Admin",
  removeAdmin: "Remove",
  role: "Role",
  allProductsDesc: "Manage seller products",
  productTitle: "Title",
  price: "Price",
  currency: "ICP",
  featured: "Featured",
  hidden: "Hidden",
  deleted: "Deleted",
  deleteProduct: "Delete Product",
  subscriptionsDesc: "Manage seller subscriptions",
  renewalDate: "Renewal Date",
  renewSubscription: "Renew Subscription",
  // User Management
  userManagement: "User Management",
  userManagementDesc: "Manage sellers, buyers, and admin roles",
  sellersTab: "Sellers",
  buyersTab: "Buyers",
  searchSellers: "Search by name, phone, or store...",
  searchBuyers: "Search by name or phone...",
  subscriptionStatus: "Subscription Status",
  inactive: "Inactive",
  noSubscription: "No subscription",
} as const;

interface I18nContextValue {
  lang: Language;
  t: Translations;
  setLang: (lang: Language) => void;
  isRTL: boolean;
}

const I18nContext = createContext<I18nContextValue>({
  lang: "ar",
  t: arTranslations as Translations,
  setLang: () => {},
  isRTL: true,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>("ar");

  const handleSetLang = (newLang: Language) => {
    setLang(newLang);
    const html = document.documentElement;
    if (newLang === "ar") {
      html.setAttribute("dir", "rtl");
      html.setAttribute("lang", "ar");
    } else {
      html.setAttribute("dir", "ltr");
      html.setAttribute("lang", "en");
    }
  };

  return (
    <I18nContext.Provider
      value={{
        lang,
        t: lang === "ar" ? (arTranslations as Translations) : enTranslations,
        setLang: handleSetLang,
        isRTL: lang === "ar",
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
