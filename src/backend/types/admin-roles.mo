import Common "common";

module {
  /// Extended admin role variants — backward compatible with the legacy #Admin role.
  public type AdminRole = {
    #SuperAdmin;   // Full control: user management, fees, all approvals
    #Moderator;    // Review and approve/reject seller & buyer requests only
    #FinanceAdmin; // Manage fees, payment methods, review payment receipts only
  };

  /// A record tying a principal to an admin role.
  public type AdminRoleEntry = {
    principal : Common.UserId;
    role : AdminRole;
    assignedAt : Common.Timestamp;
  };
};
