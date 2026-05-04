import Debug "mo:core/Debug";
import Common "../types/common";
import AdminRoleTypes "../types/admin-roles";
import AdminRoleLib "../lib/admin-roles";
import Map "mo:core/Map";

mixin (
  adminRoles : Map.Map<Common.UserId, AdminRoleTypes.AdminRole>,
) {

  let adminRoleState : AdminRoleLib.State = {
    adminRoles = adminRoles;
  };

  /// SuperAdmin only: assign or replace an admin role for a principal.
  public shared ({ caller }) func setAdminRole(
    principal : Common.UserId,
    role : AdminRoleTypes.AdminRole,
  ) : async () {
    Debug.todo();
  };

  /// SuperAdmin only: remove an admin role from a principal.
  public shared ({ caller }) func removeAdminRole(
    principal : Common.UserId,
  ) : async () {
    Debug.todo();
  };

  /// Any admin: list all admin principals and their roles.
  public shared query ({ caller }) func getAdminRoles() : async [AdminRoleTypes.AdminRoleEntry] {
    Debug.todo();
  };

  /// Any caller: get the AdminRole for a specific principal (returns null if not admin).
  public shared query ({ caller }) func getAdminRole(
    principal : Common.UserId,
  ) : async ?AdminRoleTypes.AdminRole {
    Debug.todo();
  };

};
