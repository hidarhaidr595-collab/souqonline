import Common "common";

module {
  public type Product = {
    id : Nat;
    sellerId : Common.UserId;
    title : Text;
    description : Text;
    price : Nat;
    category : Common.Category;
    imageUrl : Text;
    paymentMethods : [Text];
    status : Common.ProductStatus;
    isFeatured : Bool;
    createdAt : Common.Timestamp;
  };
};
