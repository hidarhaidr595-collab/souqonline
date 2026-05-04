import Common "common";

module {
  public type KycStatus = {
    #Pending;
    #Approved;
    #Rejected;
  };

  public type BuyerProfile = {
    id : Common.UserId;
    fullName : Text;
    phoneNumber : Text;
    idPhotoFrontUrl : Text;
    idPhotoBackUrl : Text;
    kycStatus : KycStatus;
    submittedAt : Common.Timestamp;
    reviewedAt : ?Common.Timestamp;
    adminNotes : ?Text;
  };
};
