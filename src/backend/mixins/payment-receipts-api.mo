import Debug "mo:core/Debug";
import Common "../types/common";
import ReceiptTypes "../types/payment-receipts";
import ReceiptLib "../lib/payment-receipts";
import AdminRoleTypes "../types/admin-roles";
import AdminRoleLib "../lib/admin-roles";
import List "mo:core/List";
import Map "mo:core/Map";

mixin (
  receipts : List.List<ReceiptTypes.PaymentReceipt>,
  nextReceiptId : Nat,
  adminRoles : Map.Map<Common.UserId, AdminRoleTypes.AdminRole>,
) {

  let receiptState : ReceiptLib.State = {
    receipts = receipts;
    var nextReceiptId = nextReceiptId;
  };

  let receiptAdminRoleState : AdminRoleLib.State = {
    adminRoles = adminRoles;
  };

  /// Seller: submit a new payment receipt for a given category.
  public shared ({ caller }) func submitPaymentReceipt(
    category : Common.Category,
    receiptImageUrl : Text,
  ) : async ReceiptTypes.PaymentReceipt {
    Debug.todo();
  };

  /// Admin (SuperAdmin or FinanceAdmin): retrieve all submitted receipts.
  public shared query ({ caller }) func getPaymentReceipts() : async [ReceiptTypes.PaymentReceipt] {
    Debug.todo();
  };

  /// Seller: retrieve only the caller's own receipts.
  public shared query ({ caller }) func getMyPaymentReceipts() : async [ReceiptTypes.PaymentReceipt] {
    Debug.todo();
  };

  /// Admin (SuperAdmin or FinanceAdmin): verify or reject a receipt, optionally attaching notes.
  public shared ({ caller }) func reviewPaymentReceipt(
    receiptId : Nat,
    status : ReceiptTypes.ReceiptStatus,
    adminNotes : ?Text,
  ) : async ?ReceiptTypes.PaymentReceipt {
    Debug.todo();
  };

};
