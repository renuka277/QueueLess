
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import {
  ArrowLeft,
  Users,
  UserCheck,
  UserX,
  Building2,
  ClipboardList,
  RefreshCw,
  Search,
  Plus,
  Pencil,
  KeyRound,
  X,
  CheckCircle,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

function StaffManagement() {
  const [staff, setStaff] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId, setActionId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const [selectedStaff, setSelectedStaff] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
  });

  const [editForm, setEditForm] = useState({
    fullName: "",
    email: "",
    phone: "",
  });

  const [newPassword, setNewPassword] = useState("");

  async function fetchStaff(isRefresh = false) {
    try {
      if (isRefresh) setRefreshing(true);

      setError("");
      setSuccess("");

      const [staffResponse, assignmentResponse] =
        await Promise.all([
          api.get("/admin/staff"),
          api.get("/admin/counter-assignments"),
        ]);

      setStaff(staffResponse.data);
      setAssignments(assignmentResponse.data);

      if (isRefresh) {
        setSuccess("Staff information refreshed successfully.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load staff information."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadStaff() {
      try {
        const [staffResponse, assignmentResponse] =
          await Promise.all([
            api.get("/admin/staff"),
            api.get("/admin/counter-assignments"),
          ]);

        if (!cancelled) {
          setStaff(staffResponse.data);
          setAssignments(assignmentResponse.data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load staff information."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadStaff();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredStaff = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return staff.filter(
      (person) =>
        person.fullName?.toLowerCase().includes(searchText) ||
        person.email?.toLowerCase().includes(searchText) ||
        String(person.userId).includes(searchText)
    );
  }, [staff, search]);

  function getAssignment(userId) {
    return assignments.find(
      (assignment) => assignment.userId === userId
    );
  }

  const activeCount = staff.filter(
    (person) => person.isActive
  ).length;

  const inactiveCount = staff.length - activeCount;

  const assignedCount = staff.filter(
    (person) => getAssignment(person.userId)
  ).length;

  function closeForms() {
    setShowForm(false);
    setShowEditForm(false);
    setShowPasswordForm(false);
    setSelectedStaff(null);
    setNewPassword("");
  }

  async function createStaff(event) {
    event.preventDefault();

    try {
      setActionId("CREATE");
      setError("");
      setSuccess("");

      await api.post("/admin/staff", form);

      setForm({
        fullName: "",
        email: "",
        password: "",
        phone: "",
      });

      setShowForm(false);
      setSuccess("Staff account created successfully.");

      await fetchStaff();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create staff account."
      );
    } finally {
      setActionId(null);
    }
  }

  function openEditForm(person) {
    setSelectedStaff(person);

    setEditForm({
      fullName: person.fullName || "",
      email: person.email || "",
      phone: person.phone || "",
    });

    setShowEditForm(true);
    setShowForm(false);
    setShowPasswordForm(false);

    setError("");
    setSuccess("");
  }

  async function updateStaff(event) {
    event.preventDefault();

    if (!selectedStaff) return;

    try {
      setActionId(selectedStaff.userId);
      setError("");
      setSuccess("");

      await api.put(
        `/admin/staff/${selectedStaff.userId}`,
        editForm
      );

      setShowEditForm(false);
      setSelectedStaff(null);

      await fetchStaff();

      setSuccess("Staff details updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update staff details."
      );
    } finally {
      setActionId(null);
    }
  }

  function openStatusConfirmation(person) {
    setConfirmation({
      person,
      newStatus: !person.isActive,
    });
  }

  async function updateStatus(person, newStatus) {
    try {
      setActionId(person.userId);
      setError("");
      setSuccess("");

      await api.put(
        `/admin/users/${person.userId}/status?active=${newStatus}`
      );

      setConfirmation(null);

      await fetchStaff();

      setSuccess(
        `${person.fullName} ${
          newStatus ? "activated" : "deactivated"
        } successfully.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update staff status."
      );
    } finally {
      setActionId(null);
    }
  }

  async function resetPassword(event) {
    event.preventDefault();

    if (!selectedStaff) return;

    try {
      setActionId(selectedStaff.userId);
      setError("");
      setSuccess("");

      await api.put(
        `/admin/users/${selectedStaff.userId}/password`,
        { newPassword }
      );

      const staffName = selectedStaff.fullName;

      setShowPasswordForm(false);
      setSelectedStaff(null);
      setNewPassword("");

      setSuccess(
        `Password reset successfully for ${staffName}.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to reset password."
      );
    } finally {
      setActionId(null);
    }
  }

  return (
    <div className="staff-management-page">
      <header className="staff-management-header">
        <div>
          <Link to="/admin/dashboard" className="admin-back-link">
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <p className="admin-page-label">ADMINISTRATION</p>
          <h1>Staff Management</h1>
          <p>Manage QueueLess bank staff accounts.</p>
        </div>

        <div className="staff-management-header-actions">
          <button
            className="staff-refresh-button"
            onClick={() => fetchStaff(true)}
            disabled={refreshing || loading}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "staff-management-spin" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>

          <button
            className="staff-create-button"
            onClick={() => {
              closeForms();
              setShowForm(true);
              setError("");
              setSuccess("");
            }}
          >
            <Plus size={18} />
            Create Staff
          </button>
        </div>
      </header>

      <section className="staff-management-summary">
        <div className="staff-management-summary-card">
          <div className="staff-management-summary-icon blue">
            <Users size={23} />
          </div>
          <div>
            <p>Total Staff</p>
            <h2>{staff.length}</h2>
          </div>
        </div>

        <div className="staff-management-summary-card">
          <div className="staff-management-summary-icon green">
            <UserCheck size={23} />
          </div>
          <div>
            <p>Active Staff</p>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="staff-management-summary-card">
          <div className="staff-management-summary-icon purple">
            <Building2 size={23} />
          </div>
          <div>
            <p>Assigned Staff</p>
            <h2>{assignedCount}</h2>
          </div>
        </div>

        <div className="staff-management-summary-card">
          <div className="staff-management-summary-icon orange">
            <ClipboardList size={23} />
          </div>
          <div>
            <p>Unassigned Staff</p>
            <h2>{staff.length - assignedCount}</h2>
          </div>
        </div>

        <div className="staff-management-summary-card">
          <div className="staff-management-summary-icon red">
            <UserX size={23} />
          </div>
          <div>
            <p>Inactive Staff</p>
            <h2>{inactiveCount}</h2>
          </div>
        </div>
      </section>

      {success && (
        <div className="staff-management-success">
          <CheckCircle size={19} />
          {success}
        </div>
      )}

      {error && (
        <div className="staff-management-error">
          <AlertCircle size={19} />
          <span>{error}</span>
          <button onClick={() => fetchStaff()}>Retry</button>
        </div>
      )}

      {showForm && (
        <section className="staff-form-card">
          <div className="staff-form-heading">
            <div>
              <h2>Create New Staff Account</h2>
              <p>Enter the details to register a new staff member.</p>
            </div>
            <button
              className="staff-form-close"
              onClick={closeForms}
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={createStaff}>
            <div className="staff-form-grid">
              <label>
                Full Name
                <input
                  type="text"
                  placeholder="Enter full name"
                  value={form.fullName}
                  onChange={(e) =>
                    setForm({ ...form, fullName: e.target.value })
                  }
                  required
                />
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  placeholder="Enter email address"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  required
                />
              </label>

              <label>
                Password
                <input
                  type="password"
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  required
                />
              </label>

              <label>
                Phone Number
                <input
                  type="tel"
                  placeholder="Enter phone number"
                  value={form.phone}
                  onChange={(e) =>
                    setForm({ ...form, phone: e.target.value })
                  }
                  required
                />
              </label>
            </div>

            <div className="staff-form-actions">
              <button
                type="submit"
                className="staff-create-button"
                disabled={actionId === "CREATE"}
              >
                {actionId === "CREATE"
                  ? "Creating..."
                  : "Create Staff"}
              </button>

              <button
                type="button"
                className="staff-cancel-button"
                onClick={closeForms}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {showEditForm && selectedStaff && (
        <section className="staff-form-card">
          <div className="staff-form-heading">
            <div>
              <h2>Edit Staff Details</h2>
              <p>Update {selectedStaff.fullName}'s information.</p>
            </div>
            <button
              className="staff-form-close"
              onClick={closeForms}
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={updateStaff}>
            <div className="staff-form-grid">
              <label>
                Full Name
                <input
                  type="text"
                  value={editForm.fullName}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      fullName: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      email: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Phone Number
                <input
                  type="tel"
                  value={editForm.phone}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      phone: e.target.value,
                    })
                  }
                  required
                />
              </label>
            </div>

            <div className="staff-form-actions">
              <button
                type="submit"
                className="staff-create-button"
                disabled={actionId === selectedStaff.userId}
              >
                {actionId === selectedStaff.userId
                  ? "Saving..."
                  : "Save Changes"}
              </button>

              <button
                type="button"
                className="staff-cancel-button"
                onClick={closeForms}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {showPasswordForm && selectedStaff && (
        <section className="staff-form-card">
          <div className="staff-form-heading">
            <div>
              <h2>Reset Staff Password</h2>
              <p>
                Set a new password for {selectedStaff.fullName}.
              </p>
            </div>
            <button
              className="staff-form-close"
              onClick={closeForms}
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={resetPassword}>
            <label className="staff-password-label">
              New Password
              <input
                type="password"
                placeholder="Enter new password (minimum 8 characters)"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </label>

            <div className="staff-form-actions">
              <button
                type="submit"
                className="staff-create-button"
                disabled={actionId === selectedStaff.userId}
              >
                {actionId === selectedStaff.userId
                  ? "Resetting..."
                  : "Reset Password"}
              </button>

              <button
                type="button"
                className="staff-cancel-button"
                onClick={closeForms}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="staff-management-table-section">
        <div className="staff-management-table-heading">
          <div>
            <h2>Registered Staff Members</h2>
            <span>{filteredStaff.length} staff members found</span>
          </div>
        </div>

        <div className="staff-management-search">
          <Search size={19} />
          <input
            placeholder="Search staff by name, email or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch("")} aria-label="Clear search">
              <X size={17} />
            </button>
          )}
        </div>

        {loading ? (
          <div className="staff-management-loading">
            <RefreshCw size={27} className="staff-management-spin" />
            <p>Loading staff information...</p>
          </div>
        ) : filteredStaff.length === 0 ? (
          <div className="staff-management-empty">
            <Users size={40} />
            <h3>No Staff Members Found</h3>
            <p>Try another search or create a new staff account.</p>
            <button onClick={() => setSearch("")}>
              Clear Search
            </button>
          </div>
        ) : (
          <div className="staff-management-table-wrapper">
            <table className="staff-management-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Staff Details</th>
                  <th>Phone</th>
                  <th>Assigned Counter</th>
                  <th>Branch Service ID</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredStaff.map((person) => {
                  const assignment = getAssignment(person.userId);

                  return (
                    <tr key={person.userId}>
                      <td>
                        <span className="staff-management-id">
                          #{person.userId}
                        </span>
                      </td>

                      <td>
                        <div className="staff-management-person">
                          <strong>{person.fullName}</strong>
                          <small>{person.email}</small>
                        </div>
                      </td>

                      <td>{person.phone || "—"}</td>

                      <td>
                        {assignment?.counterName || "Not assigned"}
                      </td>

                      <td>
                        {assignment
                          ? assignment.branchServiceId ||
                            "See counter details"
                          : "—"}
                      </td>

                      <td>
                        <span
                          className={
                            person.isActive
                              ? "user-status active"
                              : "user-status inactive"
                          }
                        >
                          <span />
                          {person.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <div className="staff-row-actions">
                          <button
                            className="staff-action-edit"
                            onClick={() => openEditForm(person)}
                            disabled={actionId === person.userId}
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            className="staff-action-password"
                            onClick={() => {
                              setSelectedStaff(person);
                              setShowPasswordForm(true);
                              setShowEditForm(false);
                              setShowForm(false);
                              setNewPassword("");
                              setError("");
                              setSuccess("");
                            }}
                            disabled={actionId === person.userId}
                          >
                            <KeyRound size={14} />
                            Reset Password
                          </button>

                          <button
                            className={
                              person.isActive
                                ? "user-deactivate-button"
                                : "user-activate-button"
                            }
                            disabled={actionId === person.userId}
                            onClick={() =>
                              openStatusConfirmation(person)
                            }
                          >
                            {actionId === person.userId
                              ? "Please wait..."
                              : person.isActive
                                ? "Deactivate"
                                : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {confirmation && (
        <div
          className="staff-confirm-overlay"
          onClick={() => {
            if (actionId === null) setConfirmation(null);
          }}
        >
          <div
            className="staff-confirm-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="staff-confirm-close"
              onClick={() => setConfirmation(null)}
              disabled={actionId !== null}
              aria-label="Close dialog"
            >
              <X size={20} />
            </button>

            <div className="staff-confirm-icon">
              {confirmation.newStatus ? (
                <UserCheck size={27} />
              ) : (
                <ShieldCheck size={27} />
              )}
            </div>

            <h2>
              {confirmation.newStatus
                ? "Activate Staff Account"
                : "Deactivate Staff Account"}
            </h2>

            <p>
              Are you sure you want to{" "}
              {confirmation.newStatus ? "activate" : "deactivate"}{" "}
              <strong>{confirmation.person.fullName}</strong>'s account?
            </p>

            {!confirmation.newStatus && (
              <p className="staff-confirm-note">
                Their active counter assignment will also be released.
              </p>
            )}

            <div className="staff-confirm-actions">
              <button
                className="staff-cancel-button"
                onClick={() => setConfirmation(null)}
                disabled={actionId !== null}
              >
                Cancel
              </button>

              <button
                className={
                  confirmation.newStatus
                    ? "staff-create-button"
                    : "staff-confirm-deactivate"
                }
                onClick={() =>
                  updateStatus(
                    confirmation.person,
                    confirmation.newStatus
                  )
                }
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

export default StaffManagement;
