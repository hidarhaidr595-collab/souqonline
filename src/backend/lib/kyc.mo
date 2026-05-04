import Common "../types/common";
import KycTypes "../types/kyc";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";

module {
  public type State = {
    buyerProfiles : Map.Map<Common.UserId, KycTypes.BuyerProfile>;
  };

  public func registerBuyerWithKyc(
    state : State,
    caller : Common.UserId,
    fullName : Text,
    phoneNumber : Text,
    idPhotoFrontUrl : Text,
    idPhotoBackUrl : Text,
  ) : () {
    if (caller.isAnonymous()) Runtime.trap("Anonymous callers cannot register");
    let profile : KycTypes.BuyerProfile = {
      id = caller;
      fullName;
      phoneNumber;
      idPhotoFrontUrl;
      idPhotoBackUrl;
      kycStatus = #Pending;
      submittedAt = Time.now();
      reviewedAt = null;
      adminNotes = null;
    };
    state.buyerProfiles.add(caller, profile);
  };

  public func getMyBuyerProfile(
    state : State,
    caller : Common.UserId,
  ) : ?KycTypes.BuyerProfile {
    state.buyerProfiles.get(caller);
  };

  public func getBuyerProfiles(state : State) : [KycTypes.BuyerProfile] {
    state.buyerProfiles.entries().toArray().map<(Common.UserId, KycTypes.BuyerProfile), KycTypes.BuyerProfile>(
      func((_, p)) = p
    );
  };

  public func reviewBuyerKyc(
    state : State,
    buyerId : Common.UserId,
    approved : Bool,
    adminNotes : ?Text,
  ) : ?KycTypes.BuyerProfile {
    switch (state.buyerProfiles.get(buyerId)) {
      case null null;
      case (?profile) {
        let updated : KycTypes.BuyerProfile = {
          profile with
          kycStatus = if (approved) #Approved else #Rejected;
          reviewedAt = ?Time.now();
          adminNotes;
        };
        state.buyerProfiles.add(buyerId, updated);
        ?updated;
      };
    };
  };
};
