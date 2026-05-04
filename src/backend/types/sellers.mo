import Common "common";

module {
  public type SellerRequest = {
    id : Nat;
    principal : Common.UserId;
    fullName : Text;
    phoneNumber : Text;
    storeName : Text;
    description : Text;
    contactInfo : Text;
    businessDetails : Text;
    idPhotoFrontUrl : Text;
    idPhotoBackUrl : Text;
    status : Common.SellerRequestStatus;
    submittedAt : Common.Timestamp;
    reviewedAt : ?Common.Timestamp;
    adminNotes : ?Text;
  };

  public type Seller = {
    principal : Common.UserId;
    storeName : Text;
    isActive : Bool;
  };
};
