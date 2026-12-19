
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function StaffAssignments() {
  const [staff, setStaff] = useState([]);
  const [counters, setCounters] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [banks, setBanks] = useState([]);
  const [branches, setBranches] = useState([]);

  const [bankFilter, setBankFilter] = useState("ALL");
  const [branchFilter, setBranchFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [selectedBank, setSelectedBank] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedStaff, setSelectedStaff] = useState("");
  const [selectedCounter, setSelectedCounter] = useState("");

  const [editingAssignment, setEditingAssignment] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [
        staffResponse,
        counterResponse,
        assignmentResponse,
        bankResponse,
      ] = await Promise.all([
        api.get("/admin/staff"),
        api.get("/admin/counters"),
        api.get("/admin/counter-assignments"),
        api.get("/banks"),
      ]);

      const bankData = bankResponse.data;

      const branchGroups = await Promise.all(
        bankData.map(async (bank) => {
          const response = await api.get(
            `/banks/${bank.bankId}/branches`
          );

          return response.data.map((branch) => ({
            ...branch,
            bankId: bank.bankId,
            bankName: bank.bankName,
          }));
        })
      );

      const allBranches = branchGroups.flat();

      const serviceGroups = await Promise.all(
        allBranches.map(async (branch) => {
          const response = await api.get(
            `/branches/${branch.branchId}/services`
          );

          return response.data.map((service) => ({
            ...service,
            branchId: branch.branchId,
            branchName: branch.branchName,
            bankId: branch.bankId,
            bankName: branch.bankName,
          }));
        })
      );

      const serviceMap = new Map(
        serviceGroups.flat().map((service) => [
          service.branchServiceId,
          service,
        ])
      );

      const enrichedCounters = counterResponse.data.map((counter) => {
        const service = serviceMap.get(counter.branchServiceId);

        return {
          ...counter,
          serviceName: service?.serviceName || "Unknown service",
          branchId: service?.branchId,
          branchName: service?.branchName || "Unknown branch",
          bankId: service?.bankId,
          bankName: service?.bankName || "Unknown bank",
        };
      });

      setStaff(staffResponse.data);
      setCounters(enrichedCounters);
      setAssignments(assignmentResponse.data);
      setBanks(bankData);
      setBranches(allBranches);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load staff assignments."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function initialLoad() {
      try {
        const [
          staffResponse,
          counterResponse,
          assignmentResponse,
          bankResponse,
        ] = await Promise.all([
          api.get("/admin/staff"),
          api.get("/admin/counters"),
          api.get("/admin/counter-assignments"),
          api.get("/banks"),
        ]);

        const bankData = bankResponse.data;

        const branchGroups = await Promise.all(
          bankData.map(async (bank) => {
            const response = await api.get(
              `/banks/${bank.bankId}/branches`
            );

            return response.data.map((branch) => ({
              ...branch,
              bankId: bank.bankId,
              bankName: bank.bankName,
            }));
          })
        );

        const allBranches = branchGroups.flat();

        const serviceGroups = await Promise.all(
          allBranches.map(async (branch) => {
            const response = await api.get(
              `/branches/${branch.branchId}/services`
            );

            return response.data.map((service) => ({
              ...service,
              branchId: branch.branchId,
              branchName: branch.branchName,
              bankId: branch.bankId,
              bankName: branch.bankName,
            }));
          })
        );

        const serviceMap = new Map(
          serviceGroups.flat().map((service) => [
            service.branchServiceId,
            service,
          ])
        );

        const enrichedCounters = counterResponse.data.map((counter) => {
          const service = serviceMap.get(counter.branchServiceId);

          return {
            ...counter,
            serviceName: service?.serviceName || "Unknown service",
            branchId: service?.branchId,
            branchName: service?.branchName || "Unknown branch",
            bankId: service?.bankId,
            bankName: service?.bankName || "Unknown bank",
          };
        });

        if (!cancelled) {
          setStaff(staffResponse.data);
          setCounters(enrichedCounters);
          setAssignments(assignmentResponse.data);
          setBanks(bankData);
          setBranches(allBranches);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            "Unable to load staff assignments."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    initialLoad();

    return () => {
      cancelled = true;
    };
  }, []);

  const assignedStaffIds = assignments.map(
    (assignment) => assignment.userId
  );

  const occupiedCounterIds = assignments.map(
    (assignment) => assignment.counterId
  );

  const availableStaff = staff.filter(
    (member) =>
      member.isActive !== false &&
      !assignedStaffIds.includes(member.userId)
  );

  const availableCounters = counters.filter(
    (counter) =>
      !occupiedCounterIds.includes(counter.counterId) &&
      counter.counterStatus === "ACTIVE" &&
      String(counter.bankId) === selectedBank &&
      String(counter.branchId) === selectedBranch
  );

  const filteredAssignments = useMemo(() => {
    return assignments.filter((assignment) => {
      const counter = counters.find(
        (item) => item.counterId === assignment.counterId
      );

      const matchesSearch =
        assignment.staffName?.toLowerCase().includes(search.toLowerCase()) ||
        assignment.counterName?.toLowerCase().includes(search.toLowerCase()) ||
        counter?.bankName?.toLowerCase().includes(search.toLowerCase()) ||
        counter?.branchName?.toLowerCase().includes(search.toLowerCase()) ||
        counter?.serviceName?.toLowerCase().includes(search.toLowerCase());

      const matchesBank =
        bankFilter === "ALL" ||
        String(counter?.bankId) === bankFilter;

      const matchesBranch =
        branchFilter === "ALL" ||
        String(counter?.branchId) === branchFilter;

      return matchesSearch && matchesBank && matchesBranch;
    });
  }, [assignments, counters, search, bankFilter, branchFilter]);

  const selectedBranches = branches.filter(
    (branch) =>
      bankFilter === "ALL" || String(branch.bankId) === bankFilter
  );

  async function handleAssign(event) {
    event.preventDefault();

    if (!selectedStaff || !selectedCounter) {
      setError("Please select a staff member and counter.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      if (editingAssignment) {
        await api.put(
          `/admin/counter-assignments/${editingAssignment.assignmentId}`,
          {
            userId: Number(selectedStaff),
            counterId: Number(selectedCounter),
          }
        );

        setMessage("Staff counter assignment updated successfully.");
      } else {
        await api.post("/admin/counter-assignments", {
          userId: Number(selectedStaff),
          counterId: Number(selectedCounter),
        });

        setMessage("Staff assigned to counter successfully.");
      }

      cancelEditing();
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save staff assignment."
      );
    } finally {
      setSaving(false);
    }
  }

  function startEditing(assignment) {
    const counter = counters.find(
      (item) => item.counterId === assignment.counterId
    );

    setEditingAssignment(assignment);
    setSelectedStaff(String(assignment.userId));
    setSelectedCounter("");
    setSelectedBank(String(counter?.bankId || ""));
    setSelectedBranch(String(counter?.branchId || ""));
    setError("");
    setMessage("");
  }

  function cancelEditing() {
    setEditingAssignment(null);
    setSelectedStaff("");
    setSelectedCounter("");
    setSelectedBank("");
    setSelectedBranch("");
  }

  async function handleUnassign(assignment) {
    const confirmed = window.confirm(
      `Unassign ${assignment.staffName} from ${assignment.counterName}?`
    );

    if (!confirmed) return;

    try {
      setActionId(assignment.assignmentId);
      setError("");
      setMessage("");

      await api.delete(
        `/admin/counter-assignments/${assignment.assignmentId}`
      );

      setMessage(
        `${assignment.staffName} was unassigned successfully.`
      );

      if (
        editingAssignment?.assignmentId === assignment.assignmentId
      ) {
        cancelEditing();
      }

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to unassign staff."
      );
    } finally {
      setActionId(null);
    }
  }

  const unassignedCount = staff.filter(
    (member) =>
      member.isActive !== false &&
      !assignedStaffIds.includes(member.userId)
  ).length;

  const availableCounterCount = counters.filter(
    (counter) =>
      counter.counterStatus === "ACTIVE" &&
      !occupiedCounterIds.includes(counter.counterId)
  ).length;

  return (
    <div className="assignment-management-page">
      <header className="assignment-management-header">
        <div>
          <Link to="/admin/dashboard" className="admin-back-link">
            ← Back to Dashboard
          </Link>

          <p className="admin-page-label">ADMINISTRATION</p>
          <h1>Staff Assignments</h1>
          <p>Assign and manage bank staff service counters.</p>
        </div>

        <button
          className="assignment-refresh"
          onClick={loadData}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </header>

      <section className="assignment-summary-grid">
        <div className="assignment-summary-card">
          <span>👨‍💼</span>
          <p>Total Staff</p>
          <h2>{staff.length}</h2>
        </div>

        <div className="assignment-summary-card">
          <span>✅</span>
          <p>Assigned Staff</p>
          <h2>{assignments.length}</h2>
        </div>

        <div className="assignment-summary-card">
          <span>📋</span>
          <p>Unassigned Staff</p>
          <h2>{unassignedCount}</h2>
        </div>

        <div className="assignment-summary-card">
          <span>🖥️</span>
          <p>Available Counters</p>
          <h2>{availableCounterCount}</h2>
        </div>
      </section>

      {message && <div className="assignment-success">{message}</div>}
      {error && <div className="assignment-error">{error}</div>}

      <section className="assignment-form-section">
        <h2>
          {editingAssignment
            ? "Reassign Staff to Another Counter"
            : "Assign Staff to Counter"}
        </h2>

        <form onSubmit={handleAssign}>
          <div className="assignment-form-grid">
            <div>
              <label>Bank</label>
              <select
                value={selectedBank}
                onChange={(e) => {
                  setSelectedBank(e.target.value);
                  setSelectedBranch("");
                  setSelectedCounter("");
                }}
                required
              >
                <option value="">Select Bank</option>
                {banks.map((bank) => (
                  <option key={bank.bankId} value={String(bank.bankId)}>
                    {bank.bankName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Branch</label>
              <select
                value={selectedBranch}
                onChange={(e) => {
                  setSelectedBranch(e.target.value);
                  setSelectedCounter("");
                }}
                required
                disabled={!selectedBank}
              >
                <option value="">Select Branch</option>
                {branches
                  .filter(
                    (branch) => String(branch.bankId) === selectedBank
                  )
                  .map((branch) => (
                    <option
                      key={branch.branchId}
                      value={String(branch.branchId)}
                    >
                      {branch.branchName}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label>Available Staff</label>
              <select
                value={selectedStaff}
                onChange={(e) => setSelectedStaff(e.target.value)}
                required
                disabled={Boolean(editingAssignment)}
              >
                <option value="">Select Staff</option>

                {editingAssignment && (
                  <option value={String(editingAssignment.userId)}>
                    {editingAssignment.staffName}
                  </option>
                )}

                {availableStaff.map((member) => (
                  <option key={member.userId} value={String(member.userId)}>
                    {member.fullName} ({member.email})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Available Counter</label>
              <select
                value={selectedCounter}
                onChange={(e) => setSelectedCounter(e.target.value)}
                required
                disabled={!selectedBranch}
              >
                <option value="">Select Counter</option>

                {availableCounters.map((counter) => (
                  <option
                    key={counter.counterId}
                    value={String(counter.counterId)}
                  >
                    {counter.counterName} - {counter.serviceName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="staff-form-actions">
            <button
              type="submit"
              className="assignment-submit-button"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingAssignment
                  ? "Save Reassignment"
                  : "+ Assign Staff"}
            </button>

            {editingAssignment && (
              <button
                type="button"
                className="staff-cancel-button"
                onClick={cancelEditing}
              >
                Cancel Reassignment
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="assignment-list-section">
        <div className="assignment-list-heading">
          <h2>Current Staff Assignments</h2>
          <span>{filteredAssignments.length} assignments found</span>
        </div>

        <div className="assignment-filters">
          <input
            placeholder="Search staff, counter, bank or branch..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={bankFilter}
            onChange={(e) => {
              setBankFilter(e.target.value);
              setBranchFilter("ALL");
            }}
          >
            <option value="ALL">All Banks</option>
            {banks.map((bank) => (
              <option key={bank.bankId} value={String(bank.bankId)}>
                {bank.bankName}
              </option>
            ))}
          </select>

          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
          >
            <option value="ALL">All Branches</option>
            {selectedBranches.map((branch) => (
              <option key={branch.branchId} value={String(branch.branchId)}>
                {branch.branchName}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p>Loading assignments...</p>
        ) : (
          <div className="assignment-table-wrapper">
            <table className="assignment-table">
              <thead>
                <tr>
                  <th>Assignment ID</th>
                  <th>Staff Member</th>
                  <th>Bank</th>
                  <th>Branch</th>
                  <th>Counter</th>
                  <th>Service</th>
                  <th>Assigned Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredAssignments.map((assignment) => {
                  const counter = counters.find(
                    (item) => item.counterId === assignment.counterId
                  );

                  return (
                    <tr key={assignment.assignmentId}>
                      <td>#{assignment.assignmentId}</td>

                      <td>
                        <strong>{assignment.staffName}</strong>
                        <small>Staff ID: {assignment.userId}</small>
                      </td>

                      <td>{counter?.bankName || "—"}</td>
                      <td>{counter?.branchName || "—"}</td>
                      <td>{assignment.counterName}</td>
                      <td>{counter?.serviceName || "—"}</td>

                      <td>
                        {assignment.assignedAt
                          ? new Date(assignment.assignedAt).toLocaleDateString()
                          : "—"}
                      </td>

                      <td>
                        <div className="staff-row-actions">
                          <button
                            type="button"
                            className="staff-password-button"
                            onClick={() => startEditing(assignment)}
                          >
                            Reassign
                          </button>

                          <button
                            type="button"
                            className="user-deactivate-button"
                            disabled={actionId === assignment.assignmentId}
                            onClick={() => handleUnassign(assignment)}
                          >
                            {actionId === assignment.assignmentId
                              ? "Please wait..."
                              : "Unassign"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredAssignments.length === 0 && (
                  <tr>
                    <td colSpan="8" className="assignment-empty">
                      No assignments found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default StaffAssignments;
