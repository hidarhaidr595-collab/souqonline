import Common "../types/common";
import ProductLib "../lib/products";
import ProductTypes "../types/products";
import SellerLib "../lib/sellers";
import SellerTypes "../types/sellers";
import SubscriptionLib "../lib/subscriptions";
import SubscriptionTypes "../types/subscriptions";
import UserLib "../lib/users";
import Map "mo:core/Map";
import List "mo:core/List";
import Runtime "mo:core/Runtime";

mixin (
  products : List.List<ProductTypes.Product>,
  nextProductId : Nat,
  sellers : Map.Map<Common.UserId, SellerTypes.Seller>,
  nextSellerRequestId : Nat,
  subscriptions : Map.Map<Common.UserId, SubscriptionTypes.Subscription>,
  adminSettingsCell : SubscriptionLib.AdminSettingsRef,
  userRoles : Map.Map<Common.UserId, Common.Role>,
  sellerRequests : List.List<SellerTypes.SellerRequest>,
) {

  let productState : ProductLib.State = {
    products = products;
    var nextProductId = nextProductId;
  };

  let productSellerState : SellerLib.State = {
    requests = sellerRequests;
    sellers = sellers;
    var nextRequestId = nextSellerRequestId;
  };

  let productUserState : UserLib.State = { roles = userRoles };

  // Returns active seller IDs for filtering
  func _activeSellers() : [Common.UserId] {
    SubscriptionLib.getActiveSellers(subscriptions);
  };

  // Returns seller name pairs for search
  func _sellerNames() : [(Common.UserId, Text)] {
    sellers.entries().toArray().map<(Common.UserId, SellerTypes.Seller), (Common.UserId, Text)>(
      func((id, s)) = (id, s.storeName)
    );
  };

  public shared query ({ caller }) func getProducts(categoryFilter : ?Common.Category) : async [ProductTypes.Product] {
    ProductLib.getActiveProducts(productState, _activeSellers(), categoryFilter);
  };

  public shared query ({ caller }) func searchProducts(searchTerm : Text) : async [ProductTypes.Product] {
    ProductLib.searchProducts(productState, _activeSellers(), searchTerm, _sellerNames());
  };

  public shared query ({ caller }) func getProduct(productId : Nat) : async ?ProductTypes.Product {
    ProductLib.getProduct(productState, productId);
  };

  public shared ({ caller }) func addProduct(
    title : Text,
    description : Text,
    price : Nat,
    category : Common.Category,
    imageUrl : Text,
    paymentMethods : [Text],
  ) : async ProductTypes.Product {
    if (not SellerLib.isApprovedActiveSeller(productSellerState, caller)) {
      Runtime.trap("Only approved active sellers can add products");
    };
    if (not SubscriptionLib.hasActiveSubscription(subscriptions, caller)) {
      Runtime.trap("Active subscription required to add products");
    };
    ProductLib.addProduct(productState, caller, title, description, price, category, imageUrl, paymentMethods);
  };

  public shared ({ caller }) func editProduct(
    productId : Nat,
    title : Text,
    description : Text,
    price : Nat,
    category : Common.Category,
    imageUrl : Text,
    paymentMethods : [Text],
  ) : async ?ProductTypes.Product {
    if (not SellerLib.isApprovedActiveSeller(productSellerState, caller)) {
      Runtime.trap("Only approved active sellers can edit products");
    };
    ProductLib.editProduct(productState, caller, productId, title, description, price, category, imageUrl, paymentMethods);
  };

  public shared ({ caller }) func deleteProduct(productId : Nat) : async Bool {
    ProductLib.deleteProduct(productState, caller, productId);
  };

  public shared query ({ caller }) func getMyProducts() : async [ProductTypes.Product] {
    ProductLib.getMyProducts(productState, caller);
  };

  public shared ({ caller }) func deleteProductAsAdmin(productId : Nat) : async Bool {
    if (not UserLib.isAdmin(productUserState, caller)) Runtime.trap("Admin only");
    ProductLib.deleteProductAsAdmin(productState, productId);
  };

  public shared ({ caller }) func featureProduct(productId : Nat, featured : Bool) : async Bool {
    if (not UserLib.isAdmin(productUserState, caller)) Runtime.trap("Admin only");
    ProductLib.featureProduct(productState, productId, featured);
  };
};
