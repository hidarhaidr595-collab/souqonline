import Common "../types/common";
import SubscriptionLib "../lib/subscriptions";
import SubscriptionTypes "../types/subscriptions";
import SellerTypes "../types/sellers";
import UserLib "../lib/users";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";

mixin (
  subscriptions : Map.Map<Common.UserId, SubscriptionTypes.Subscription>,
  adminSettingsCell : SubscriptionLib.AdminSettingsRef,
  userRoles : Map.Map<Common.UserId, Common.Role>,
  sellers : Map.Map<Common.UserId, SellerTypes.Seller>,
) {

  let subscriptionUserState : UserLib.State = { roles = userRoles };

  public shared query ({ caller }) func getMySubscription() : async ?SubscriptionTypes.Subscription {
    subscriptions.get(caller);
  };

  public shared query ({ caller }) func getSubscriptions() : async [SubscriptionTypes.Subscription] {
    if (not UserLib.isAdmin(subscriptionUserState, caller)) Runtime.trap("Admin only");
    subscriptions.entries().toArray().map<(Common.UserId, SubscriptionTypes.Subscription), SubscriptionTypes.Subscription>(
      func((_, sub)) = sub
    );
  };

  public shared ({ caller }) func renewSubscription(
    sellerId : Common.UserId,
    renewalDate : Common.Timestamp,
    paymentMethodNote : ?Text,
  ) : async SubscriptionTypes.Subscription {
    if (caller != sellerId and not UserLib.isAdmin(subscriptionUserState, caller)) {
      Runtime.trap("Only admin or the seller themselves can renew subscriptions");
    };
    SubscriptionLib.renewSubscription(subscriptions, sellerId, renewalDate, paymentMethodNote);
  };

  /// Admin: update all admin settings (payment methods, per-category fees, fee description).
  public shared ({ caller }) func setAdminSettings(
    methods : [Text],
    categoryFees : SubscriptionTypes.CategoryFees,
    platformFeeDescription : Text,
  ) : async () {
    if (not UserLib.isAdmin(subscriptionUserState, caller)) Runtime.trap("Admin only");
    SubscriptionLib.setAdminSettings(adminSettingsCell, methods, categoryFees, platformFeeDescription);
  };

  /// Query the current admin settings (public, readable by anyone).
  public shared query ({ caller }) func getAdminSettings() : async SubscriptionTypes.AdminSettings {
    adminSettingsCell.value;
  };

};
