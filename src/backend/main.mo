import Map "mo:core/Map";
import List "mo:core/List";
import Common "types/common";
import SellerTypes "types/sellers";
import ProductTypes "types/products";
import SubscriptionTypes "types/subscriptions";
import KycTypes "types/kyc";
import AdminRoleTypes "types/admin-roles";
import ReceiptTypes "types/payment-receipts";
import UsersMixin "mixins/users-api";
import SellersMixin "mixins/sellers-api";
import ProductsMixin "mixins/products-api";
import SubscriptionsMixin "mixins/subscriptions-api";
import KycMixin "mixins/kyc-api";
import AdminRolesMixin "mixins/admin-roles-api";
import PaymentReceiptsMixin "mixins/payment-receipts-api";
import SubscriptionLib "lib/subscriptions";
import Principal "mo:core/Principal";
import Migration "migration";



(with migration = Migration.run)
actor {
  // --- Stable State ---
  let userRoles = Map.empty<Common.UserId, Common.Role>();
  let sellerRequests = List.empty<SellerTypes.SellerRequest>();
  let sellers = Map.empty<Common.UserId, SellerTypes.Seller>();
  var nextSellerRequestId : Nat = 0;
  let products = List.empty<ProductTypes.Product>();
  var nextProductId : Nat = 0;
  let subscriptions = Map.empty<Common.UserId, SubscriptionTypes.Subscription>();
  let adminSettingsCell : SubscriptionLib.AdminSettingsRef = {
    var value = {
      marketplaceFeePaymentMethods = [] : [Text];
      categoryFees = { clothing = 5; food = 5; electronics = 5; realEstate = 5 };
      platformFeeDescription = "";
    };
  };
  let buyerProfiles = Map.empty<Common.UserId, KycTypes.BuyerProfile>();
  // Admin-roles domain state
  let adminRoles = Map.empty<Common.UserId, AdminRoleTypes.AdminRole>();
  // Payment receipts domain state
  let receipts = List.empty<ReceiptTypes.PaymentReceipt>();
  var nextReceiptId : Nat = 0;

  // --- Sample Data (populated once at canister init) ---
  do {
    // Admin principal (well-known placeholder — replaced by real admin on first setAdminPaymentMethods call)
    let adminId = Principal.fromText("2vxsx-fae"); // anonymous placeholder
    userRoles.add(adminId, #Admin);

    // Seller 1 — Clothing & Electronics
    let seller1Id = Principal.fromText("aaaaa-aa"); // IC management canister as placeholder
    userRoles.add(seller1Id, #Seller);
    sellers.add(
      seller1Id,
      { principal = seller1Id; storeName = "متجر النور / Al-Nour Store"; isActive = true },
    );
    let req1 : SellerTypes.SellerRequest = {
      id = nextSellerRequestId;
      principal = seller1Id;
      fullName = "محمد العلي / Mohammed Al-Ali";
      phoneNumber = "+966-50-0000001";
      storeName = "متجر النور / Al-Nour Store";
      description = "متجر متخصص في الملابس والإلكترونيات / Clothing and electronics specialist";
      contactInfo = "+966-50-0000001";
      businessDetails = "سجل تجاري رقم 1001 / CR No. 1001";
      idPhotoFrontUrl = "https://picsum.photos/seed/id1front/400/300";
      idPhotoBackUrl = "https://picsum.photos/seed/id1back/400/300";
      status = #Approved;
      submittedAt = 1_700_000_000_000_000_000;
      reviewedAt = ?1_700_000_100_000_000_000;
      adminNotes = ?"تم التحقق من الوثائق / Documents verified";
    };
    nextSellerRequestId += 1;
    sellerRequests.add(req1);
    // Active subscription for seller 1 (renews 1 year from a fixed past date)
    subscriptions.add(
      seller1Id,
      {
        sellerId = seller1Id;
        renewalDate = 4_000_000_000_000_000_000; // far future
        status = #Active;
        adminPaymentMethodNote = ?"تحويل بنكي / Bank transfer";
      },
    );

    // Seller 2 — Food & Real Estate
    let seller2Id = Principal.fromText("2ibo7-dia");
    userRoles.add(seller2Id, #Seller);
    sellers.add(
      seller2Id,
      { principal = seller2Id; storeName = "سوق المدينة / Madina Market"; isActive = true },
    );
    let req2 : SellerTypes.SellerRequest = {
      id = nextSellerRequestId;
      principal = seller2Id;
      fullName = "فاطمة الزهراني / Fatima Al-Zahrani";
      phoneNumber = "+966-50-0000002";
      storeName = "سوق المدينة / Madina Market";
      description = "متجر متخصص في الأغذية والعقارات / Food and real estate marketplace";
      contactInfo = "+966-50-0000002";
      businessDetails = "سجل تجاري رقم 1002 / CR No. 1002";
      idPhotoFrontUrl = "https://picsum.photos/seed/id2front/400/300";
      idPhotoBackUrl = "https://picsum.photos/seed/id2back/400/300";
      status = #Approved;
      submittedAt = 1_700_100_000_000_000_000;
      reviewedAt = ?1_700_100_100_000_000_000;
      adminNotes = ?"تم التحقق / Verified";
    };
    nextSellerRequestId += 1;
    sellerRequests.add(req2);
    subscriptions.add(
      seller2Id,
      {
        sellerId = seller2Id;
        renewalDate = 4_000_000_000_000_000_000;
        status = #Active;
        adminPaymentMethodNote = ?"دفع نقدي / Cash";
      },
    );

    // Seller 3 (Pending) — not approved yet
    let seller3Id = Principal.fromText("un4fu-tqaaa-aaaab-qadjq-cai");
    let req3 : SellerTypes.SellerRequest = {
      id = nextSellerRequestId;
      principal = seller3Id;
      fullName = "خالد السعدي / Khaled Al-Saadi";
      phoneNumber = "+966-50-0000003";
      storeName = "بوتيك ستار / Star Boutique";
      description = "أزياء عصرية وملابس رسمية / Trendy and formal fashion";
      contactInfo = "+966-50-0000003";
      businessDetails = "سجل تجاري رقم 1003 / CR No. 1003";
      idPhotoFrontUrl = "https://picsum.photos/seed/id3front/400/300";
      idPhotoBackUrl = "https://picsum.photos/seed/id3back/400/300";
      status = #Pending;
      submittedAt = 1_710_000_000_000_000_000;
      reviewedAt = null;
      adminNotes = null;
    };
    nextSellerRequestId += 1;
    sellerRequests.add(req3);

    // Admin settings — sample payment methods for platform fees
    adminSettingsCell.value := {
      marketplaceFeePaymentMethods = [
        "تحويل بنكي - بنك الراجحي / Bank Transfer - Al-Rajhi Bank",
        "تحويل بنكي - البنك الأهلي / Bank Transfer - NCB",
        "دفع نقدي / Cash Payment",
        "PayPal",
      ];
      categoryFees = { clothing = 5; food = 3; electronics = 7; realEstate = 2 };
      platformFeeDescription = "رسوم منصة شهرية / Monthly platform fee";
    };

    // --- Sample Products ---
    // Clothing products (seller1)
    products.add({
      id = nextProductId;
      sellerId = seller1Id;
      title = "عباءة كلاسيكية سوداء / Classic Black Abaya";
      description = "عباءة نسائية أنيقة من القماش الراقي، مناسبة لجميع المناسبات / Elegant women's abaya made of premium fabric, suitable for all occasions";
      price = 250;
      category = #Clothing;
      imageUrl = "https://picsum.photos/seed/abaya1/400/400";
      paymentMethods = ["تحويل بنكي / Bank Transfer", "الدفع عند الاستلام / Cash on Delivery"];
      status = #Active;
      isFeatured = true;
      createdAt = 1_700_200_000_000_000_000;
    });
    nextProductId += 1;

    products.add({
      id = nextProductId;
      sellerId = seller1Id;
      title = "بدلة رجالية رسمية / Men's Formal Suit";
      description = "بدلة رجالية فاخرة باللون الكحلي، قماش عالي الجودة / Luxury navy men's suit, high-quality fabric";
      price = 800;
      category = #Clothing;
      imageUrl = "https://picsum.photos/seed/suit1/400/400";
      paymentMethods = ["تحويل بنكي / Bank Transfer"];
      status = #Active;
      isFeatured = false;
      createdAt = 1_700_201_000_000_000_000;
    });
    nextProductId += 1;

    // Electronics products (seller1)
    products.add({
      id = nextProductId;
      sellerId = seller1Id;
      title = "هاتف ذكي برو ماكس / Smartphone Pro Max";
      description = "هاتف ذكي بكاميرا 108 ميغابكسل وبطارية 5000 مللي أمبير / Smartphone with 108MP camera and 5000mAh battery";
      price = 3500;
      category = #Electronics;
      imageUrl = "https://picsum.photos/seed/phone1/400/400";
      paymentMethods = ["تحويل بنكي / Bank Transfer", "PayPal"];
      status = #Active;
      isFeatured = true;
      createdAt = 1_700_202_000_000_000_000;
    });
    nextProductId += 1;

    // Food products (seller2)
    products.add({
      id = nextProductId;
      sellerId = seller2Id;
      title = "تمر مجدول فاخر / Premium Medjool Dates";
      description = "تمر مجدول طازج من المدينة المنورة، صندوق 1 كيلوغرام / Fresh Medjool dates from Madinah, 1kg box";
      price = 120;
      category = #Food;
      imageUrl = "https://picsum.photos/seed/dates1/400/400";
      paymentMethods = ["الدفع عند الاستلام / Cash on Delivery", "تحويل بنكي / Bank Transfer"];
      status = #Active;
      isFeatured = true;
      createdAt = 1_700_203_000_000_000_000;
    });
    nextProductId += 1;

    products.add({
      id = nextProductId;
      sellerId = seller2Id;
      title = "عسل سدر طبيعي / Natural Sidr Honey";
      description = "عسل سدر أصيل من اليمن، كيلوغرام واحد / Authentic Sidr honey from Yemen, 1 kilogram";
      price = 350;
      category = #Food;
      imageUrl = "https://picsum.photos/seed/honey1/400/400";
      paymentMethods = ["الدفع عند الاستلام / Cash on Delivery"];
      status = #Active;
      isFeatured = false;
      createdAt = 1_700_204_000_000_000_000;
    });
    nextProductId += 1;

    // Real Estate (seller2)
    products.add({
      id = nextProductId;
      sellerId = seller2Id;
      title = "شقة للإيجار - الرياض / Apartment for Rent - Riyadh";
      description = "شقة 3 غرف نوم في حي النرجس، الرياض. قريبة من الخدمات والمدارس / 3-bedroom apartment in Al-Narjis district, Riyadh. Close to services and schools";
      price = 45000;
      category = #RealEstate;
      imageUrl = "https://picsum.photos/seed/apt1/400/400";
      paymentMethods = ["تحويل بنكي / Bank Transfer", "شيك مصرفي / Bank Check"];
      status = #Active;
      isFeatured = true;
      createdAt = 1_700_205_000_000_000_000;
    });
    nextProductId += 1;
  };

  // --- Mixins ---
  include UsersMixin(userRoles);
  include SellersMixin(sellerRequests, sellers, nextSellerRequestId, userRoles);
  include ProductsMixin(
    products,
    nextProductId,
    sellers,
    nextSellerRequestId,
    subscriptions,
    adminSettingsCell,
    userRoles,
    sellerRequests,
  );
  include SubscriptionsMixin(subscriptions, adminSettingsCell, userRoles, sellers);
  include KycMixin(buyerProfiles, userRoles);
  include AdminRolesMixin(adminRoles);
  include PaymentReceiptsMixin(receipts, nextReceiptId, adminRoles);
};

