import Common "../types/common";
import KycTypes "../types/kyc";
import KycLib "../lib/kyc";
import UserLib "../lib/users";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";

mixin (
  buyerProfiles : Map.Map<Common.UserId, KycTypes.BuyerProfile>,
  userRoles : Map.Map<Common.UserId, Common.Role>,
) {

  let kycState : KycLib.State = { buyerProfiles = buyerProfiles };
  let kycUserState : UserLib.State = { roles = userRoles };

  /// Register as a buyer with full KYC information.
  public shared ({ caller }) func registerBuyer(
    fullName : Text,
    phoneNumber : Text,
    idPhotoFrontUrl : Text,
    idPhotoBackUrl : Text,
  ) : async () {
    KycLib.registerBuyerWithKyc(kycState, caller, fullName, phoneNumber, idPhotoFrontUrl, idPhotoBackUrl);
    // Set role to Buyer so the user can access buyer-only routes
    if (UserLib.getRole(kycUserState, caller) == null) {
      userRoles.add(caller, #Buyer);
    };
  };

  /// Buyer: fetch own KYC profile and status.
  public shared query ({ caller }) func getMyBuyerProfile() : async ?KycTypes.BuyerProfile {
    KycLib.getMyBuyerProfile(kycState, caller);
  };

  /// Admin: list all buyer profiles with KYC documents.
  public shared query ({ caller }) func getBuyerProfiles() : async [KycTypes.BuyerProfile] {
    if (not UserLib.isAdmin(kycUserState, caller)) Runtime.trap("Admin only");
    KycLib.getBuyerProfiles(kycState);
  };

  /// Admin: approve or reject a buyer KYC request.
  public shared ({ caller }) func reviewBuyerKyc(
    buyerId : Common.UserId,
    approved : Bool,
    adminNotes : ?Text,
  ) : async ?KycTypes.BuyerProfile {
    if (not UserLib.isAdmin(kycUserState, caller)) Runtime.trap("Admin only");
    KycLib.reviewBuyerKyc(kycState, buyerId, approved, adminNotes);
  };
};
