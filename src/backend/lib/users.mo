import Common "../types/common";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";

module {
  public type State = {
    roles : Map.Map<Common.UserId, Common.Role>;
  };

  // Register caller as a buyer (idempotent — skip if already has a role)
  public func registerBuyer(state : State, caller : Common.UserId) : () {
    if (caller.isAnonymous()) Runtime.trap("Anonymous callers cannot register");
    switch (state.roles.get(caller)) {
      case (?_) {}; // already registered
      case null { state.roles.add(caller, #Buyer) };
    };
  };

  public func getRole(state : State, caller : Common.UserId) : ?Common.Role {
    state.roles.get(caller);
  };

  public func requireRole(state : State, caller : Common.UserId, role : Common.Role) : () {
    switch (state.roles.get(caller)) {
      case (?r) {
        if (r != role) Runtime.trap("Access denied: required role not met");
      };
      case null { Runtime.trap("Access denied: user not registered") };
    };
  };

  public func isAdmin(state : State, caller : Common.UserId) : Bool {
    switch (state.roles.get(caller)) {
      case (?#Admin) true;
      case _ false;
    };
  };

  public func isSeller(state : State, caller : Common.UserId) : Bool {
    switch (state.roles.get(caller)) {
      case (?#Seller) true;
      case _ false;
    };
  };

  // Grant a specific role (used internally during approval / sample data init)
  public func setRole(state : State, userId : Common.UserId, role : Common.Role) : () {
    state.roles.add(userId, role);
  };
};
