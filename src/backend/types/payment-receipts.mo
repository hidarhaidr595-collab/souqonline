import Common "common";

module {
  public type ReceiptStatus = {
    #Pending;
    #Verified;
    #Rejected;
  };

  public type PaymentReceipt = {
    id : Nat;
    sellerId : Common.UserId;
    category : Common.Category;
    receiptImageUrl : Text;
    submittedAt : Common.Timestamp;
    reviewedAt : ?Common.Timestamp;
    status : ReceiptStatus;
    adminNotes : ?Text;
  };
};
