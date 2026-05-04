import Debug "mo:core/Debug";
import Common "../types/common";
import Types "../types/payment-receipts";
import List "mo:core/List";

module {
  public type State = {
    receipts : List.List<Types.PaymentReceipt>;
    var nextReceiptId : Nat;
  };

  /// Seller submits a new payment receipt for a given category.
  public func submitReceipt(
    state : State,
    sellerId : Common.UserId,
    category : Common.Category,
    receiptImageUrl : Text,
    submittedAt : Common.Timestamp,
  ) : Types.PaymentReceipt {
    Debug.todo();
  };

  /// Admin: returns all receipts (all sellers, all statuses).
  public func getAllReceipts(state : State) : [Types.PaymentReceipt] {
    Debug.todo();
  };

  /// Seller: returns only their own receipts.
  public func getMyReceipts(
    state : State,
    sellerId : Common.UserId,
  ) : [Types.PaymentReceipt] {
    Debug.todo();
  };

  /// Admin: verifies or rejects a receipt by id, records notes and review timestamp.
  public func reviewReceipt(
    state : State,
    receiptId : Nat,
    status : Types.ReceiptStatus,
    adminNotes : ?Text,
    reviewedAt : Common.Timestamp,
  ) : ?Types.PaymentReceipt {
    Debug.todo();
  };
};
