import SubscriptionTypes "types/subscriptions";
import Map "mo:core/Map";
import Principal "mo:core/Principal";

module {
  // Old AdminSettings type (from previous canister version)
  type UserId = Principal;
  type OldAdminSettings = {
    marketplaceFeePaymentMethods : [Text];
    sellerFeePercent : Nat;
    platformFeeDescription : Text;
  };

  type OldSubscriptionState = {
    subscriptions : Map.Map<UserId, SubscriptionTypes.Subscription>;
    var adminSettings : OldAdminSettings;
  };

  type OldActor = {
    var adminSettings : OldAdminSettings;
    subscriptionState : OldSubscriptionState;
    productSubscriptionState : OldSubscriptionState;
  };

  type NewActor = {
    adminSettingsCell : { var value : SubscriptionTypes.AdminSettings };
  };

  public func run(old : OldActor) : NewActor {
    let fee = old.adminSettings.sellerFeePercent;
    let newSettings : SubscriptionTypes.AdminSettings = {
      marketplaceFeePaymentMethods = old.adminSettings.marketplaceFeePaymentMethods;
      categoryFees = { clothing = fee; food = fee; electronics = fee; realEstate = fee };
      platformFeeDescription = old.adminSettings.platformFeeDescription;
    };
    // subscriptionState and productSubscriptionState are consumed but not produced
    // (intentionally dropped — state is now held in subscriptions map + adminSettingsCell)
    ignore old.subscriptionState;
    ignore old.productSubscriptionState;
    { adminSettingsCell = { var value = newSettings } };
  };
};
