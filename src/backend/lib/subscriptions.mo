import Common "../types/common";
import Types "../types/subscriptions";
import Map "mo:core/Map";
import Time "mo:core/Time";

module {
  public type AdminSettingsRef = { var value : Types.AdminSettings };

  public func getMySubscription(subscriptions : Map.Map<Common.UserId, Types.Subscription>, caller : Common.UserId) : ?Types.Subscription {
    subscriptions.get(caller);
  };

  public func getSubscriptions(subscriptions : Map.Map<Common.UserId, Types.Subscription>) : [Types.Subscription] {
    subscriptions.entries().toArray().map<(Common.UserId, Types.Subscription), Types.Subscription>(
      func((_, sub)) = sub
    );
  };

  public func renewSubscription(
    subscriptions : Map.Map<Common.UserId, Types.Subscription>,
    sellerId : Common.UserId,
    renewalDate : Common.Timestamp,
    paymentMethodNote : ?Text,
  ) : Types.Subscription {
    let sub : Types.Subscription = {
      sellerId;
      renewalDate;
      status = #Active;
      adminPaymentMethodNote = paymentMethodNote;
    };
    subscriptions.add(sellerId, sub);
    sub;
  };

  public func setAdminSettings(
    settingsRef : AdminSettingsRef,
    methods : [Text],
    categoryFees : Types.CategoryFees,
    platformFeeDescription : Text,
  ) : () {
    settingsRef.value := {
      marketplaceFeePaymentMethods = methods;
      categoryFees;
      platformFeeDescription;
    };
  };

  public func getAdminPaymentMethods(settingsRef : AdminSettingsRef) : [Text] {
    settingsRef.value.marketplaceFeePaymentMethods;
  };

  public func hasActiveSubscription(subscriptions : Map.Map<Common.UserId, Types.Subscription>, sellerId : Common.UserId) : Bool {
    switch (subscriptions.get(sellerId)) {
      case (?sub) {
        sub.status == #Active and sub.renewalDate > Time.now();
      };
      case null false;
    };
  };

  public func getActiveSellers(subscriptions : Map.Map<Common.UserId, Types.Subscription>) : [Common.UserId] {
    subscriptions.entries().toArray()
      .filter(func((_, sub) : (Common.UserId, Types.Subscription)) : Bool {
        sub.status == #Active and sub.renewalDate > Time.now()
      })
      .map<(Common.UserId, Types.Subscription), Common.UserId>(func((id, _)) = id);
  };
};
