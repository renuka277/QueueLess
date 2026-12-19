
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import {
  ArrowLeft,
  Users,
  UserRound,
  UserCog,
  ShieldCheck,
  RefreshCw,
  Search,
  AlertCircle,
  CheckCircle,
  X,
  UserCheck,
  UserX,
  Shield,
} from "lucide-react";

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId, setActionId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [confirmation, setConfirmation] = useState(null);

  async function fetchUsers(isRefresh = false) {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");
      setSuccess("");

      const response = await api.get("/admin/users");
      setUsers(response.data);

      if (isRefresh) {
        setSuccess("User list refreshed successfully.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load users."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadUsers() {
      try {
        const response = await api.get("/admin/users");

        if (!cancelled) {
          setUsers(response.data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Unable to load users."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadUsers();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredUsers = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        user.fullName?.toLowerCase().includes(searchText) ||
        user.email?.toLowerCase().includes(searchText) ||
        String(user.userId).includes(searchText);

      const matchesRole =
        roleFilter === "ALL" || user.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  const customerCount = users.filter(
    (user) => user.role === "CUSTOMER"
  ).length;

  const staffCount = users.filter(
    (user) => user.role === "STAFF"
  ).length;

  const adminCount = users.filter(
    (user) => user.role === "ADMIN"
  ).length;

  const activeCount = users.filter(
    (user) => user.isActive
  ).length;

  async function updateStatus(user) {
    const newStatus = !user.isActive;

    try {
      setActionId(user.userId);
      setError("");
      setSuccess("");

      const response = await api.put(
        `/admin/users/${user.userId}/status?active=${newStatus}`
      );

      setUsers((previous) =>
        previous.map((item) =>
          item.userId === user.userId
            ? { ...item, ...response.data }
            : item
        )
      );

      setSuccess(
        `${user.fullName} ${
          newStatus ? "activated" : "deactivated"
        } successfully.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update user status."
      );
    } finally {
      setActionId(null);
    }
  }

  async function updateRole(user, newRole) {
    if (newRole === user.role) {
      setConfirmation(null);
      return;
    }

    try {
      setActionId(user.userId);
      setError("");
      setSuccess("");

      const response = await api.put(
        `/admin/users/${user.userId}/role?role=${newRole}`
      );

      setUsers((previous) =>
        previous.map((item) =>
          item.userId === user.userId
            ? { ...item, ...response.data }
            : item
        )
      );

      setSuccess(`${user.fullName}'s role updated successfully.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update user role."
      );
    } finally {
      setActionId(null);
      setConfirmation(null);
    }
  }

  function openRoleConfirmation(user, newRole) {
    if (newRole === user.role) return;

    setConfirmation({
      type: "ROLE",
      user,
      newRole,
    });
  }

  function openStatusConfirmation(user) {
    setConfirmation({
      type: "STATUS",
      user,
      newStatus: !user.isActive,
    });
  }

  async function confirmAction() {
    if (!confirmation) return;

    const { type, user, newRole } = confirmation;

    if (type === "ROLE") {
      await updateRole(user, newRole);
    } else {
      setConfirmation(null);
      await updateStatus(user);
    }
  }

  return (
    <div className="user-management-page">
      <header className="user-management-header">
        <div>
          <Link to="/admin/dashboard" className="admin-back-link">
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <p className="admin-page-label">ADMINISTRATION</p>
          <h1>User Management</h1>
          <p>Manage all QueueLess registered accounts.</p>
        </div>

        <button
          className="user-refresh-button"
          onClick={() => fetchUsers(true)}
          disabled={refreshing || loading}
        >
          <RefreshCw
            size={17}
            className={refreshing ? "user-spinning" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </header>

      <section className="user-summary-grid">
        <div className="user-summary-card">
          <div className="user-summary-icon blue">
            <Users size={23} />
          </div>
          <div>
            <p>Total Users</p>
            <h2>{users.length}</h2>
          </div>
        </div>

        <div className="user-summary-card">
          <div className="user-summary-icon green">
            <UserRound size={23} />
          </div>
          <div>
            <p>Customers</p>
            <h2>{customerCount}</h2>
          </div>
        </div>

        <div className="user-summary-card">
          <div className="user-summary-icon purple">
            <UserCog size={23} />
          </div>
          <div>
            <p>Staff</p>
            <h2>{staffCount}</h2>
          </div>
        </div>

        <div className="user-summary-card">
          <div className="user-summary-icon orange">
            <ShieldCheck size={23} />
          </div>
          <div>
            <p>Admins</p>
            <h2>{adminCount}</h2>
          </div>
        </div>

        <div className="user-summary-card">
          <div className="user-summary-icon teal">
            <UserCheck size={23} />
          </div>
          <div>
            <p>Active Users</p>
            <h2>{activeCount}</h2>
          </div>
        </div>
      </section>

      <section className="user-table-section">
        <div className="user-table-heading">
          <div>
            <h2>Registered Users</h2>
            <span>
              {filteredUsers.length} users found
            </span>
          </div>
        </div>

        <div className="user-filters">
          <div className="user-search-box">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search by name, email or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={17} />
              </button>
            )}
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="ALL">All Roles</option>
            <option value="CUSTOMER">Customers</option>
            <option value="STAFF">Staff</option>
            <option value="ADMIN">Admins</option>
          </select>
        </div>

        {success && (
          <div className="user-success">
            <CheckCircle size={19} />
            {success}
          </div>
        )}

        {error && (
          <div className="user-error">
            <AlertCircle size={19} />
            <span>{error}</span>
            {!loading && (
              <button onClick={() => fetchUsers()}>
                Retry
              </button>
            )}
          </div>
        )}

        {loading ? (
          <div className="user-loading">
            <RefreshCw size={28} className="user-spinning" />
            <p>Loading registered users...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="user-empty-state">
            <Users size={40} />
            <h3>No Users Found</h3>
            <p>
              No registered users match your search or selected filter.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setRoleFilter("ALL");
              }}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="user-table-wrapper">
            <table className="user-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User Details</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Registered</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.userId}>
                    <td>
                      <span className="user-id">
                        #{user.userId}
                      </span>
                    </td>

                    <td>
                      <div className="user-details-cell">
                        <strong>{user.fullName}</strong>
                        <small>{user.email}</small>
                      </div>
                    </td>

                    <td>{user.phone || "—"}</td>

                    <td>
                      <select
                        className="user-role-select"
                        value={user.role}
                        disabled={actionId === user.userId}
                        onChange={(e) =>
                          openRoleConfirmation(user, e.target.value)
                        }
                      >
                        <option value="CUSTOMER">CUSTOMER</option>
                        <option value="STAFF">STAFF</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>

                    <td>
                      <span
                        className={
                          user.isActive
                            ? "user-status active"
                            : "user-status inactive"
                        }
                      >
                        <span />
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "—"}
                    </td>

                    <td>
                      <button
                        className={
                          user.isActive
                            ? "user-deactivate-button"
                            : "user-activate-button"
                        }
                        disabled={actionId === user.userId}
                        onClick={() => {
  console.log("Deactivate clicked:", user.userId);
  openStatusConfirmation(user);
}}
                      >
                        {actionId === user.userId
                          ? "Updating..."
                          : user.isActive
                            ? "Deactivate"
                            : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {confirmation && (
        <div
          className="user-modal-overlay"
          onClick={() => {
            if (!actionId) setConfirmation(null);
          }}
        >
          <div
            className="user-confirm-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="user-modal-close"
              onClick={() => setConfirmation(null)}
              disabled={actionId !== null}
              aria-label="Close confirmation"
            >
              <X size={20} />
            </button>

            <div className="user-modal-icon">
              {confirmation.type === "ROLE" ? (
                <Shield size={27} />
              ) : confirmation.newStatus ? (
                <UserCheck size={27} />
              ) : (
                <UserX size={27} />
              )}
            </div>

            <h2>
              {confirmation.type === "ROLE"
                ? "Confirm Role Change"
                : confirmation.newStatus
                  ? "Activate User"
                  : "Deactivate User"}
            </h2>

            {confirmation.type === "ROLE" ? (
              <p>
                Are you sure you want to change{" "}
                <strong>{confirmation.user.fullName}</strong>'s role
                from <strong>{confirmation.user.role}</strong> to{" "}
                <strong>{confirmation.newRole}</strong>?
              </p>
            ) : (
              <p>
                Are you sure you want to{" "}
                {confirmation.newStatus ? "activate" : "deactivate"}{" "}
                <strong>{confirmation.user.fullName}</strong>'s account?
              </p>
            )}

            <div className="user-modal-actions">
              <button
                className="user-modal-cancel"
                onClick={() => setConfirmation(null)}
                disabled={actionId !== null}
              >
                Cancel
              </button>

              <button
                className="user-modal-confirm"
                onClick={confirmAction}
                disabled={actionId !== null}
              >
                {actionId !== null ? "Updating..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserManagement;
