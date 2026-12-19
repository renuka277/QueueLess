
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import LogoutButton from "../../components/LogoutButton";
import {
  Clock,
  LayoutDashboard,
  Users,
  UserCog,
  Landmark,
  Building2,
  BriefcaseBusiness,
  Monitor,
  ClipboardList,
  Ticket,
  Bell,
  ChartNoAxesCombined,
  RefreshCw,
  AlertCircle,
  Download,
  Menu,
  X,
} from "lucide-react";

const menuItems = [
  { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  { label: "User Management", path: "/admin/users", icon: Users },
  { label: "Staff Management", path: "/admin/staff", icon: UserCog },
  { label: "Bank Management", path: "/admin/banks", icon: Landmark },
  { label: "Branch Management", path: "/admin/branches", icon: Building2 },
  { label: "Banking Services", path: "/admin/services", icon: BriefcaseBusiness },
  { label: "Counter Management", path: "/admin/counters", icon: Monitor },
  { label: "Staff Assignments", path: "/admin/assignments", icon: ClipboardList },
  { label: "Token Monitoring", path: "/admin/tokens", icon: Ticket },
  { label: "Notifications", path: "/admin/notifications", icon: Bell },
  { label: "Reports", path: "/admin/reports", icon: ChartNoAxesCombined },
];

const initialSummary = {
  totalTokens: 0,
  waitingTokens: 0,
  calledTokens: 0,
  servingTokens: 0,
  completedTokens: 0,
  cancelledTokens: 0,
  skippedTokens: 0,
  activeTokens: 0,
};

function ReportTable({ title, rows }) {
  return (
    <section className="reports-section">
      <div className="admin-section-heading">
        <div>
          <h2>{title}</h2>
          <span>{rows.length} records</span>
        </div>
      </div>

      <div className="reports-table-wrapper">
        <table className="reports-table">
          <thead>
            <tr>
              {[
                "Name",
                "Total",
                "Waiting",
                "Called",
                "Serving",
                "Completed",
                "Cancelled",
                "Skipped",
              ].map((heading) => (
                <th className="reports-table-heading" key={heading}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan="8" className="reports-table-cell reports-empty">
                  No records available.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id}>
                  <td className="reports-table-cell">{row.name}</td>
                  <td className="reports-table-cell">{row.totalTokens}</td>
                  <td className="reports-table-cell">{row.waitingTokens}</td>
                  <td className="reports-table-cell">{row.calledTokens}</td>
                  <td className="reports-table-cell">{row.servingTokens}</td>
                  <td className="reports-table-cell">{row.completedTokens}</td>
                  <td className="reports-table-cell">{row.cancelledTokens}</td>
                  <td className="reports-table-cell">{row.skippedTokens}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Reports() {
  const [summary, setSummary] = useState(initialSummary);
  const [banks, setBanks] = useState([]);
  const [branches, setBranches] = useState([]);
  const [services, setServices] = useState([]);
  const [daily, setDaily] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [downloading, setDownloading] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function fetchReports() {
    const results = await Promise.all([
      api.get("/admin/reports/summary"),
      api.get("/admin/reports/banks"),
      api.get("/admin/reports/branches"),
      api.get("/admin/reports/services"),
      api.get("/admin/reports/daily"),
    ]);

    setSummary(results[0].data);
    setBanks(results[1].data);
    setBranches(results[2].data);
    setServices(results[3].data);
    setDaily(results[4].data);
  }

  useEffect(() => {
    let cancelled = false;

    async function loadReports() {
      try {
        const results = await Promise.all([
          api.get("/admin/reports/summary"),
          api.get("/admin/reports/banks"),
          api.get("/admin/reports/branches"),
          api.get("/admin/reports/services"),
          api.get("/admin/reports/daily"),
        ]);

        if (!cancelled) {
          setSummary(results[0].data);
          setBanks(results[1].data);
          setBranches(results[2].data);
          setServices(results[3].data);
          setDaily(results[4].data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Unable to load reports."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadReports();

    return () => {
      cancelled = true;
    };
  }, []);

  async function refreshReports() {
    try {
      setRefreshing(true);
      setError("");
      setMessage("");

      await fetchReports();
      setMessage("Reports refreshed successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to refresh reports."
      );
    } finally {
      setRefreshing(false);
    }
  }

  async function downloadReport(type) {
    try {
      setDownloading(type);
      setError("");
      setMessage("");

      const response = await api.get(
        `/admin/reports/export?type=${type}`,
        { responseType: "blob" }
      );

      const blob = new Blob([response.data], {
        type: "text/csv;charset=utf-8;",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download =
        type === "summary"
          ? "token-summary.csv"
          : type === "daily"
            ? "daily-report.csv"
            : `${type}-report.csv`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

      setMessage(`${type} report downloaded successfully.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Unable to download ${type} report.`
      );
    } finally {
      setDownloading("");
    }
  }

  const summaryCards = [
    { label: "Total Tokens", value: summary.totalTokens, color: "blue" },
    { label: "Waiting", value: summary.waitingTokens, color: "orange" },
    { label: "Called", value: summary.calledTokens, color: "purple" },
    { label: "Serving", value: summary.servingTokens, color: "teal" },
    { label: "Completed", value: summary.completedTokens, color: "green" },
    { label: "Cancelled", value: summary.cancelledTokens, color: "pink" },
    { label: "Skipped", value: summary.skippedTokens, color: "orange" },
    { label: "Active Tokens", value: summary.activeTokens, color: "blue" },
  ];

  return (
    <div className="admin-layout">
      {sidebarOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="admin-logo">
          <Clock size={27} />
          <span>QueueLess</span>

          <button
            className="admin-close-sidebar"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={22} />
          </button>
        </div>

        <p className="admin-menu-label">MAIN MENU</p>

        <nav className="admin-navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={
                  item.label === "Reports"
                    ? "admin-nav-link active"
                    : "admin-nav-link"
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <LogoutButton />
        </div>
      </aside>

      <main className="admin-content">
        <header className="admin-topbar">
          <div className="admin-topbar-heading">
            <button
              className="admin-menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={23} />
            </button>

            <div>
              <p>ADMINISTRATION</p>
              <h1>Reports & Analytics</h1>
            </div>
          </div>
        </header>

        <section className="admin-welcome">
          <div>
            <span className="admin-welcome-label">
              ADMINISTRATOR PORTAL
            </span>
            <h2>QueueLess Reports</h2>
            <p>View token statistics and banking activity reports.</p>
          </div>

          <div className="admin-welcome-icon">
            <ChartNoAxesCombined size={55} />
          </div>
        </section>

        <section className="admin-stats-section">
          <div className="admin-section-heading">
            <div>
              <h2>Token Statistics</h2>
              <span>Overall token status summary</span>
            </div>

            <button
              className="admin-refresh-button"
              onClick={refreshReports}
              disabled={refreshing || loading}
            >
              <RefreshCw
                size={17}
                className={refreshing ? "admin-spinning" : ""}
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {message && <div className="admin-success">{message}</div>}

          {error && (
            <div className="admin-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="admin-loading">
              <RefreshCw size={27} className="admin-spinning" />
              <p>Loading reports...</p>
            </div>
          ) : (
            <div className="admin-stats-grid">
              {summaryCards.map((card) => (
                <div className="admin-stat-card" key={card.label}>
                  <div className={`admin-stat-icon ${card.color}`}>
                    <Ticket size={25} />
                  </div>

                  <div className="admin-stat-details">
                    <p>{card.label}</p>
                    <h3>{card.value}</h3>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="reports-summary-export">
            <button
              className="admin-refresh-button"
              onClick={() => downloadReport("summary")}
              disabled={!!downloading}
            >
              <Download size={17} />
              {downloading === "summary"
                ? "Downloading..."
                : "Export Summary CSV"}
            </button>
          </div>
        </section>

        {!loading && (
          <>
            <ReportTable title="Bank-wise Report" rows={banks} />

            <div className="reports-export-actions">
              <button
                className="admin-refresh-button"
                onClick={() => downloadReport("banks")}
                disabled={!!downloading}
              >
                <Download size={17} />
                {downloading === "banks"
                  ? "Downloading..."
                  : "Export Banks CSV"}
              </button>
            </div>

            <ReportTable title="Branch-wise Report" rows={branches} />

            <div className="reports-export-actions">
              <button
                className="admin-refresh-button"
                onClick={() => downloadReport("branches")}
                disabled={!!downloading}
              >
                <Download size={17} />
                {downloading === "branches"
                  ? "Downloading..."
                  : "Export Branches CSV"}
              </button>
            </div>

            <ReportTable title="Service-wise Report" rows={services} />

            <div className="reports-export-actions">
              <button
                className="admin-refresh-button"
                onClick={() => downloadReport("services")}
                disabled={!!downloading}
              >
                <Download size={17} />
                {downloading === "services"
                  ? "Downloading..."
                  : "Export Services CSV"}
              </button>
            </div>

            <section className="reports-section">
              <div className="admin-section-heading">
                <div>
                  <h2>Daily Token Report</h2>
                  <span>Token generation by date</span>
                </div>

                <button
                  className="admin-refresh-button"
                  onClick={() => downloadReport("daily")}
                  disabled={!!downloading}
                >
                  <Download size={17} />
                  {downloading === "daily"
                    ? "Downloading..."
                    : "Export Daily CSV"}
                </button>
              </div>

              <div className="reports-table-wrapper">
                <table className="reports-table">
                  <thead>
                    <tr>
                      {[
                        "Date",
                        "Total",
                        "Waiting",
                        "Called",
                        "Serving",
                        "Completed",
                        "Cancelled",
                        "Skipped",
                      ].map((heading) => (
                        <th className="reports-table-heading" key={heading}>
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {daily.length === 0 ? (
                      <tr>
                        <td
                          colSpan="8"
                          className="reports-table-cell reports-empty"
                        >
                          No daily records available.
                        </td>
                      </tr>
                    ) : (
                      daily.map((row) => (
                        <tr key={row.date}>
                          <td className="reports-table-cell">{row.date}</td>
                          <td className="reports-table-cell">{row.totalTokens}</td>
                          <td className="reports-table-cell">{row.waitingTokens}</td>
                          <td className="reports-table-cell">{row.calledTokens}</td>
                          <td className="reports-table-cell">{row.servingTokens}</td>
                          <td className="reports-table-cell">{row.completedTokens}</td>
                          <td className="reports-table-cell">{row.cancelledTokens}</td>
                          <td className="reports-table-cell">{row.skippedTokens}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        <footer className="admin-footer">
          © 2026 QueueLess. Smart Banking, Less Waiting.
        </footer>
      </main>
    </div>
  );
}

export default Reports;
