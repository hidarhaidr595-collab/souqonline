import Common "common";

module {
  public type Subscription = {
    sellerId : Common.UserId;
    renewalDate : Common.Timestamp;
    status : Common.SubscriptionStatus;
    adminPaymentMethodNote : ?Text;
  };

  /// Per-category fee configuration. Each field is the fee percentage (0-100) for that category.
  public type CategoryFees = {
    clothing : Nat;
    food : Nat;
    electronics : Nat;
    realEstate : Nat;
  };

  public type AdminSettings = {
    marketplaceFeePaymentMethods : [Text];
    /// Per-category seller fee percentages (replaces the former flat sellerFeePercent).
    categoryFees : CategoryFees;
    platformFeeDescription : Text;
  };
};

