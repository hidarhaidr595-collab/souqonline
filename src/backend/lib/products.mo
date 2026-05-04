import Common "../types/common";
import Types "../types/products";
import List "mo:core/List";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";

module {
  public type State = {
    products : List.List<Types.Product>;
    var nextProductId : Nat;
  };

  public func addProduct(
    state : State,
    caller : Common.UserId,
    title : Text,
    description : Text,
    price : Nat,
    category : Common.Category,
    imageUrl : Text,
    paymentMethods : [Text],
  ) : Types.Product {
    let id = state.nextProductId;
    state.nextProductId += 1;
    let product : Types.Product = {
      id;
      sellerId = caller;
      title;
      description;
      price;
      category;
      imageUrl;
      paymentMethods;
      status = #Active;
      isFeatured = false;
      createdAt = Time.now();
    };
    state.products.add(product);
    product;
  };

  public func editProduct(
    state : State,
    caller : Common.UserId,
    productId : Nat,
    title : Text,
    description : Text,
    price : Nat,
    category : Common.Category,
    imageUrl : Text,
    paymentMethods : [Text],
  ) : ?Types.Product {
    var result : ?Types.Product = null;
    state.products.mapInPlace(func(p : Types.Product) : Types.Product {
      if (p.id == productId and p.sellerId == caller and p.status != #Deleted) {
        let updated : Types.Product = { p with title; description; price; category; imageUrl; paymentMethods };
        result := ?updated;
        updated;
      } else { p };
    });
    result;
  };

  public func deleteProduct(state : State, caller : Common.UserId, productId : Nat) : Bool {
    var deleted = false;
    state.products.mapInPlace(func(p : Types.Product) : Types.Product {
      if (p.id == productId and p.sellerId == caller and p.status != #Deleted) {
        deleted := true;
        { p with status = #Deleted };
      } else { p };
    });
    deleted;
  };

  public func deleteProductAsAdmin(state : State, productId : Nat) : Bool {
    var deleted = false;
    state.products.mapInPlace(func(p : Types.Product) : Types.Product {
      if (p.id == productId and p.status != #Deleted) {
        deleted := true;
        { p with status = #Deleted };
      } else { p };
    });
    deleted;
  };

  public func getMyProducts(state : State, caller : Common.UserId) : [Types.Product] {
    state.products.filter(func(p : Types.Product) : Bool {
      p.sellerId == caller and p.status != #Deleted
    }).toArray();
  };

  public func getActiveProducts(
    state : State,
    activeSellers : [Common.UserId],
    categoryFilter : ?Common.Category,
  ) : [Types.Product] {
    state.products.filter(func(p : Types.Product) : Bool {
      if (p.status != #Active) return false;
      let sellerActive = activeSellers.find(func(sid : Common.UserId) : Bool {
        sid == p.sellerId
      }) != null;
      if (not sellerActive) return false;
      switch (categoryFilter) {
        case (?cat) p.category == cat;
        case null true;
      };
    }).toArray();
  };

  public func getProduct(state : State, productId : Nat) : ?Types.Product {
    state.products.find(func(p : Types.Product) : Bool {
      p.id == productId and p.status != #Deleted
    });
  };

  public func searchProducts(
    state : State,
    activeSellers : [Common.UserId],
    searchTerm : Text,
    sellerNames : [(Common.UserId, Text)],
  ) : [Types.Product] {
    let term = searchTerm.toLower();
    state.products.filter(func(p : Types.Product) : Bool {
      if (p.status != #Active) return false;
      let sellerActive = activeSellers.find(func(sid : Common.UserId) : Bool {
        sid == p.sellerId
      }) != null;
      if (not sellerActive) return false;
      // Match title, description, or seller name
      if (p.title.toLower().contains(#text term)) return true;
      if (p.description.toLower().contains(#text term)) return true;
      let sellerNameMatch = sellerNames.find(func((sid, name) : (Common.UserId, Text)) : Bool {
        sid == p.sellerId and name.toLower().contains(#text term)
      });
      sellerNameMatch != null;
    }).toArray();
  };

  public func featureProduct(state : State, productId : Nat, featured : Bool) : Bool {
    var done = false;
    state.products.mapInPlace(func(p : Types.Product) : Types.Product {
      if (p.id == productId and p.status != #Deleted) {
        done := true;
        { p with isFeatured = featured };
      } else { p };
    });
    done;
  };
};
