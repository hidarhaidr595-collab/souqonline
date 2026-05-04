import Common "../types/common";
import Types "../types/sellers";
import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";

module {
  public type State = {
    requests : List.List<Types.SellerRequest>;
    sellers : Map.Map<Common.UserId, Types.Seller>;
    var nextRequestId : Nat;
  };

  public func submitSellerRequest(
    state : State,
    caller : Common.UserId,
    fullName : Text,
    phoneNumber : Text,
    storeName : Text,
    description : Text,
    contactInfo : Text,
    businessDetails : Text,
    idPhotoFrontUrl : Text,
    idPhotoBackUrl : Text,
  ) : Types.SellerRequest {
    // One pending request per principal
    switch (state.requests.find(func(r : Types.SellerRequest) : Bool {
      r.principal == caller and r.status == #Pending
    })) {
      case (?_) { Runtime.trap("A pending request already exists") };
      case null {};
    };
    let id = state.nextRequestId;
    state.nextRequestId += 1;
    let req : Types.SellerRequest = {
      id;
      principal = caller;
      fullName;
      phoneNumber;
      storeName;
      description;
      contactInfo;
      businessDetails;
      idPhotoFrontUrl;
      idPhotoBackUrl;
      status = #Pending;
      submittedAt = Time.now();
      reviewedAt = null;
      adminNotes = null;
    };
    state.requests.add(req);
    req;
  };

  public func getMySellerRequest(state : State, caller : Common.UserId) : ?Types.SellerRequest {
    // Return the most recent request for this caller
    var found : ?Types.SellerRequest = null;
    state.requests.forEach(func(r : Types.SellerRequest) {
      if (r.principal == caller) { found := ?r };
    });
    found;
  };

  public func getSellerRequests(state : State) : [Types.SellerRequest] {
    state.requests.toArray();
  };

  public func reviewSellerRequest(
    state : State,
    requestId : Nat,
    status : Common.SellerRequestStatus,
    adminNotes : ?Text,
  ) : ?Types.SellerRequest {
    var result : ?Types.SellerRequest = null;
    state.requests.mapInPlace(func(r : Types.SellerRequest) : Types.SellerRequest {
      if (r.id == requestId) {
        let updated : Types.SellerRequest = {
          r with
          status;
          reviewedAt = ?Time.now();
          adminNotes;
        };
        result := ?updated;
        // If approved, add to sellers map
        if (status == #Approved) {
          state.sellers.add(
            r.principal,
            { principal = r.principal; storeName = r.storeName; isActive = true },
          );
        };
        updated;
      } else { r };
    });
    result;
  };

  public func getAllSellers(state : State) : [Types.Seller] {
    state.sellers.entries().toArray().map<(Common.UserId, Types.Seller), Types.Seller>(func((_, s)) = s);
  };

  public func deactivateSeller(state : State, sellerId : Common.UserId, active : Bool) : Bool {
    switch (state.sellers.get(sellerId)) {
      case null false;
      case (?s) {
        state.sellers.add(sellerId, { s with isActive = active });
        true;
      };
    };
  };

  public func isApprovedActiveSeller(state : State, sellerId : Common.UserId) : Bool {
    switch (state.sellers.get(sellerId)) {
      case (?s) s.isActive;
      case null false;
    };
  };

  public func getSellerName(state : State, sellerId : Common.UserId) : ?Text {
    switch (state.sellers.get(sellerId)) {
      case (?s) ?s.storeName;
      case null null;
    };
  };
};
