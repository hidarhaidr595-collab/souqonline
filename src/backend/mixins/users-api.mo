import Common "../types/common";
import UserLib "../lib/users";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";

mixin (userRoles : Map.Map<Common.UserId, Common.Role>) {

  let userState : UserLib.State = { roles = userRoles };

  public shared query ({ caller }) func getMyRole() : async ?Common.Role {
    UserLib.getRole(userState, caller);
  };
};
