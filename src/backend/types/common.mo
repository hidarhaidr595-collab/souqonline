import Time "mo:core/Time";

module {
  public type Timestamp = Time.Time;

  public type UserId = Principal;

  public type Role = {
    #Buyer;
    #Seller;
    #Admin;
  };

  public type Category = {
    #Clothing;
    #Food;
    #Electronics;
    #RealEstate;
  };

  public type SellerRequestStatus = {
    #Pending;
    #Approved;
    #Rejected;
  };

  public type ProductStatus = {
    #Active;
    #Hidden;
    #Deleted;
  };

  public type SubscriptionStatus = {
    #Active;
    #Expired;
  };

  /// Legacy single admin role — kept for backward compat with existing userRoles map.
  /// New multi-role management lives in types/admin-roles.mo.
  // Role variant already includes #Admin for legacy checks.
};
