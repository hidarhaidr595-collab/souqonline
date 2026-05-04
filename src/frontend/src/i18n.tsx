import { type ReactNode, createContext, useContext, useState } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────

export type Language = "ar" | "en";

export type Translations = Record<string, string>;

// ─── Arabic Translations ─────────────────────────────────────────────────────

const arTranslations = {
  // Nav
  browse: "تصفح المنتجات",
  sellerDashboard: "لوحة البائع",
  adminDashboard: "لوحة الإدارة",
  buyerDashboard: "لوحة المشتري",
  login: "تسجيل الدخول",
  logout: "تسجيل الخروج",
  registerAsSeller: "سجّل كبائع",
  registerAsBuyer: "سجّل كزبون",
  myAccount: "حسابي",

  // Categories
  all: "الكل",
  clothing: "الملابس",
  food: "الطعام",
  electronics: "الإلكترونيات",
  real_estate: "العقارات",

  // Header
  searchPlaceholder: "ابحث عن منتجات...",
  marketplaceName: "سوق أونلاين",
  tagline: "سوقك الرقمي للتسوق الذكي",

  // Home / Browse
  featuredProducts: "منتجات مميزة",
  latestProducts: "أحدث المنتجات",
  viewAll: "عرض الكل",
  addToCart: "أضف للسلة",
  viewDetails: "عرض التفاصيل",
  noProducts: "لا توجد منتجات متاحة حالياً",
  noProductsDesc: "تحقق مجدداً لاحقاً أو جرّب فئة مختلفة",
  price: "السعر",
  currency: "ر.س",

  // Seller Registration
  sellerRegister: "تسجيل بائع",
  sellerRegisterDesc: "أرسل طلبك للانضمام كبائع في منصتنا",
  businessName: "اسم النشاط التجاري",
  businessNameAr: "اسم النشاط (بالعربي)",
  descriptionLabel: "وصف النشاط",
  categoryLabel: "الفئة",
  phone: "رقم الهاتف",
  submitRequest: "إرسال الطلب",
  requestPending: "طلبك قيد المراجعة",
  requestApproved: "تم قبول طلبك",
  requestRejected: "تم رفض طلبك",

  // KYC
  fullName: "الاسم الكامل",
  phoneNumber: "رقم الهاتف",
  idPhotoFront: "صورة الهوية (الوجه الأمامي)",
  idPhotoBack: "صورة الهوية (الوجه الخلفي)",
  uploadIdPhoto: "رفع صورة الهوية",
  verifyIdentity: "التحقق من الهوية",
  kycPending: "التحقق قيد المراجعة",
  kycApproved: "تم التحقق من هويتك",
  kycRejected: "تم رفض طلب التحقق",
  buyerRegister: "انضم كزبون",
  buyerRegisterDesc: "أكمل تسجيلك للوصول إلى عروض البائعين",
  dragOrClick: "اسحب الصورة هنا أو انقر للاختيار",
  uploadedSuccessfully: "تم الرفع بنجاح",
  kycSubmitted: "تم إرسال طلب التحقق بنجاح",
  kycRequired: "يجب إكمال التحقق من الهوية أولاً",

  // Seller Dashboard
  myProducts: "منتجاتي",
  addProduct: "إضافة منتج",
  editProduct: "تعديل المنتج",
  deleteProduct: "حذف المنتج",
  subscription: "الاشتراك",
  renewSubscription: "تجديد الاشتراك",
  subscriptionActive: "الاشتراك نشط",
  subscriptionExpired: "الاشتراك منتهي",
  subscriptionEnds: "ينتهي في",
  paymentMethods: "طرق الدفع",

  // Admin
  sellerRequests: "طلبات البائعين",
  allSellers: "جميع البائعين",
  allProducts: "جميع المنتجات",
  allSubscriptions: "الاشتراكات",
  buyerProfiles: "المشترون (KYC)",
  approve: "قبول",
  reject: "رفض",
  deactivate: "إيقاف",
  activate: "تفعيل",
  feature: "تمييز",
  adminPaymentMethods: "طرق دفع رسوم المنصة",
  sellerFeePercent: "نسبة رسوم البائع (%)",
  platformFeeDescription: "وصف رسوم المنصة",
  adminSettings: "إعدادات المنصة",
  overview: "نظرة عامة",
  pending: "قيد الانتظار",
  approved: "مقبول",
  rejected: "مرفوض",
  active: "نشط",
  expired: "منتهي",

  // Footer
  about: "من نحن",
  terms: "الشروط والأحكام",
  contact: "اتصل بنا",
  privacy: "سياسة الخصوصية",
  footerTagline: "السوق الرقمي المتكامل",
  builtWith: "مبني بـ",

  // Auth
  loginRequired: "يجب تسجيل الدخول للمتابعة",
  loginToAccess: "سجّل دخولك للوصول إلى هذه الصفحة",
  welcomeBack: "مرحباً بعودتك",
  loggedInAs: "مسجّل الدخول كـ",

  // General
  save: "حفظ",
  cancel: "إلغاء",
  confirm: "تأكيد",
  delete: "حذف",
  edit: "تعديل",
  close: "إغلاق",
  loading: "جارٍ التحميل...",
  error: "حدث خطأ",
  success: "تمت العملية بنجاح",
  required: "هذا الحقل مطلوب",
  name: "الاسم",
  status: "الحالة",
  date: "التاريخ",
  actions: "الإجراءات",
  seller: "البائع",
  buyer: "المشتري",
  admin: "المدير",
  switchToEnglish: "English",
  switchToArabic: "العربية",
} as const;

// ─── English Translations ─────────────────────────────────────────────────────

const enTranslations: Translations = {
  browse: "Browse Products",
  sellerDashboard: "Seller Dashboard",
  adminDashboard: "Admin Dashboard",
  buyerDashboard: "Buyer Dashboard",
  login: "Login",
  logout: "Logout",
  registerAsSeller: "Register as Seller",
  registerAsBuyer: "Register as Buyer",
  myAccount: "My Account",

  all: "All",
  clothing: "Clothing",
  food: "Food",
  electronics: "Electronics",
  real_estate: "Real Estate",

  searchPlaceholder: "Search products...",
  marketplaceName: "SouqOnline",
  tagline: "Your Digital Marketplace",

  featuredProducts: "Featured Products",
  latestProducts: "Latest Products",
  viewAll: "View All",
  addToCart: "Add to Cart",
  viewDetails: "View Details",
  noProducts: "No products available",
  noProductsDesc: "Check back later or try a different category",
  price: "Price",
  currency: "SAR",

  sellerRegister: "Seller Registration",
  sellerRegisterDesc: "Submit your request to join as a seller on our platform",
  businessName: "Business Name",
  businessNameAr: "Business Name (Arabic)",
  descriptionLabel: "Business Description",
  categoryLabel: "Category",
  phone: "Phone Number",
  submitRequest: "Submit Request",
  requestPending: "Your request is under review",
  requestApproved: "Your request has been approved",
  requestRejected: "Your request has been rejected",

  // KYC
  fullName: "Full Name",
  phoneNumber: "Phone Number",
  idPhotoFront: "ID Photo (Front)",
  idPhotoBack: "ID Photo (Back)",
  uploadIdPhoto: "Upload ID Photo",
  verifyIdentity: "Verify Identity",
  kycPending: "Verification Pending Review",
  kycApproved: "Identity Verified",
  kycRejected: "Verification Rejected",
  buyerRegister: "Join as Buyer",
  buyerRegisterDesc: "Complete your registration to access seller offers",
  dragOrClick: "Drag image here or click to choose",
  uploadedSuccessfully: "Uploaded successfully",
  kycSubmitted: "Verification request submitted successfully",
  kycRequired: "Identity verification required first",

  myProducts: "My Products",
  addProduct: "Add Product",
  editProduct: "Edit Product",
  deleteProduct: "Delete Product",
  subscription: "Subscription",
  renewSubscription: "Renew Subscription",
  subscriptionActive: "Subscription Active",
  subscriptionExpired: "Subscription Expired",
  subscriptionEnds: "Ends on",
  paymentMethods: "Payment Methods",

  sellerRequests: "Seller Requests",
  allSellers: "All Sellers",
  allProducts: "All Products",
  allSubscriptions: "Subscriptions",
  buyerProfiles: "Buyers (KYC)",
  approve: "Approve",
  reject: "Reject",
  deactivate: "Deactivate",
  activate: "Activate",
  feature: "Feature",
  adminPaymentMethods: "Platform Fee Payment Methods",
  sellerFeePercent: "Seller Fee Percent (%)",
  platformFeeDescription: "Platform Fee Description",
  adminSettings: "Platform Settings",
  overview: "Overview",
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  active: "Active",
  expired: "Expired",

  about: "About",
  terms: "Terms & Conditions",
  contact: "Contact Us",
  privacy: "Privacy Policy",
  footerTagline: "The Complete Digital Marketplace",
  builtWith: "Built with",

  loginRequired: "Login required to continue",
  loginToAccess: "Please log in to access this page",
  welcomeBack: "Welcome back",
  loggedInAs: "Logged in as",

  save: "Save",
  cancel: "Cancel",
  confirm: "Confirm",
  delete: "Delete",
  edit: "Edit",
  close: "Close",
  loading: "Loading...",
  error: "An error occurred",
  success: "Operation successful",
  required: "This field is required",
  name: "Name",
  status: "Status",
  date: "Date",
  actions: "Actions",
  seller: "Seller",
  buyer: "Buyer",
  admin: "Admin",
  switchToEnglish: "English",
  switchToArabic: "العربية",
} as const;

// ─── Context ──────────────────────────────────────────────────────────────────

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

// ─── Provider ─────────────────────────────────────────────────────────────────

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

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useI18n() {
  return useContext(I18nContext);
}
