import Debug "mo:core/Debug";
import Common "../types/common";
import Types "../types/admin-roles";
import Map "mo:core/Map";

module {
  /// Mutable state for the admin-roles domain.
  public type State = {
    adminRoles : Map.Map<Common.UserId, Types.AdminRole>;
  };

  /// Returns the AdminRole of a principal, or null if not an admin.
  public func getRole(state : State, principal : Common.UserId) : ?Types.AdminRole {
    Debug.todo();
  };

  /// Returns true if the principal holds the SuperAdmin role.
  public func isSuperAdmin(state : State, principal : Common.UserId) : Bool {
    Debug.todo();
  };

  /// Returns true if the principal holds any admin role.
  public func isAnyAdmin(state : State, principal : Common.UserId) : Bool {
    Debug.todo();
  };

  /// Returns true if the principal holds a role allowed to review requests
  /// (SuperAdmin or Moderator).
  public func canModerate(state : State, principal : Common.UserId) : Bool {
    Debug.todo();
  };

  /// Returns true if the principal holds a role allowed to manage fees
  /// (SuperAdmin or FinanceAdmin).
  public func canManageFinance(state : State, principal : Common.UserId) : Bool {
    Debug.todo();
  };

  /// Assigns (or replaces) an AdminRole for a principal.
  /// Caller must be SuperAdmin — enforce in the mixin, not here.
  public func setRole(
    state : State,
    principal : Common.UserId,
    role : Types.AdminRole,
  ) : () {
    Debug.todo();
  };

  /// Removes an admin role from a principal.
  /// Caller must be SuperAdmin — enforce in the mixin.
  public func removeRole(state : State, principal : Common.UserId) : () {
    Debug.todo();
  };

  /// Returns all current admin role entries as an array.
  public func listRoles(state : State) : [Types.AdminRoleEntry] {
    Debug.todo();
  };
};
