import Common "../types/common";
import SellerLib "../lib/sellers";
import UserLib "../lib/users";
import SellerTypes "../types/sellers";
import Map "mo:core/Map";
import List "mo:core/List";
import Runtime "mo:core/Runtime";

mixin (
  sellerRequests : List.List<SellerTypes.SellerRequest>,
  sellers : Map.Map<Common.UserId, SellerTypes.Seller>,
  nextSellerRequestId : Nat,
  userRoles : Map.Map<Common.UserId, Common.Role>,
) {

  let sellerState : SellerLib.State = {
    requests = sellerRequests;
    sellers = sellers;
    var nextRequestId = nextSellerRequestId;
  };

  let sellerUserState : UserLib.State = { roles = userRoles };

  public shared ({ caller }) func submitSellerRequest(
    fullName : Text,
    phoneNumber : Text,
    storeName : Text,
    description : Text,
    contactInfo : Text,
    businessDetails : Text,
    idPhotoFrontUrl : Text,
    idPhotoBackUrl : Text,
  ) : async SellerTypes.SellerRequest {
    if (caller.isAnonymous()) Runtime.trap("Anonymous callers cannot submit requests");
    SellerLib.submitSellerRequest(sellerState, caller, fullName, phoneNumber, storeName, description, contactInfo, businessDetails, idPhotoFrontUrl, idPhotoBackUrl);
  };

  public shared query ({ caller }) func getMySellerRequest() : async ?SellerTypes.SellerRequest {
    SellerLib.getMySellerRequest(sellerState, caller);
  };

  public shared query ({ caller }) func getSellerRequests() : async [SellerTypes.SellerRequest] {
    if (not UserLib.isAdmin(sellerUserState, caller)) Runtime.trap("Admin only");
    SellerLib.getSellerRequests(sellerState);
  };

  public shared ({ caller }) func reviewSellerRequest(
    requestId : Nat,
    approved : Bool,
    adminNotes : ?Text,
  ) : async ?SellerTypes.SellerRequest {
    if (not UserLib.isAdmin(sellerUserState, caller)) Runtime.trap("Admin only");
    let status : Common.SellerRequestStatus = if (approved) #Approved else #Rejected;
    let result = SellerLib.reviewSellerRequest(sellerState, requestId, status, adminNotes);
    // If approved, also set role to Seller
    if (approved) {
      switch (result) {
        case (?req) { userRoles.add(req.principal, #Seller) };
        case null {};
      };
    };
    result;
  };

  public shared query ({ caller }) func getAllSellers() : async [SellerTypes.Seller] {
    if (not UserLib.isAdmin(sellerUserState, caller)) Runtime.trap("Admin only");
    SellerLib.getAllSellers(sellerState);
  };

  public shared ({ caller }) func deactivateSeller(sellerId : Common.UserId, active : Bool) : async Bool {
    if (not UserLib.isAdmin(sellerUserState, caller)) Runtime.trap("Admin only");
    SellerLib.deactivateSeller(sellerState, sellerId, active);
  };
};
