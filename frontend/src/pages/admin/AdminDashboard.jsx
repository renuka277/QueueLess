
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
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
  CheckCircle,
  Menu,
  X,
} from "lucide-react";

const initialStats = {
  customers: 0,
  staff: 0,
  banks: 0,
  branches: 0,
  counters: 0,
  assignments: 0,
};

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

function AdminDashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function fetchDashboard() {
    const results = await Promise.all([
      api.get("/admin/users"),
      api.get("/banks"),
      api.get("/admin/counters"),
      api.get("/admin/counter-assignments"),
    ]);

    const users = results[0].data;
    const banks = results[1].data;
    const counters = results[2].data;
    const assignments = results[3].data;

    const branchResults = await Promise.all(
      banks.map((bank) =>
        api.get(`/banks/${bank.bankId}/branches`)
      )
    );

    const branches = branchResults.reduce(
      (total, result) => total + result.data.length,
      0
    );

    return {
      customers: users.filter((u) => u.role === "CUSTOMER").length,
      staff: users.filter((u) => u.role === "STAFF").length,
      banks: banks.length,
      branches,
      counters: counters.length,
      assignments: assignments.length,
    };
  }

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const data = await fetchDashboard();

        if (!cancelled) {
          setStats(data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load dashboard statistics."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  async function refreshDashboard() {
    try {
      setRefreshing(true);
      setError("");
      setMessage("");

      const data = await fetchDashboard();
      setStats(data);
      setMessage("Dashboard refreshed successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to refresh dashboard statistics."
      );
    } finally {
      setRefreshing(false);
    }
  }

  const cards = [
    {
      title: "Total Customers",
      value: stats.customers,
      icon: Users,
      color: "blue",
    },
    {
      title: "Total Staff",
      value: stats.staff,
      icon: UserCog,
      color: "purple",
    },
    {
      title: "Total Banks",
      value: stats.banks,
      icon: Landmark,
      color: "green",
    },
    {
      title: "Total Branches",
      value: stats.branches,
      icon: Building2,
      color: "orange",
    },
    {
      title: "Total Counters",
      value: stats.counters,
      icon: Monitor,
      color: "pink",
    },
    {
      title: "Staff Assignments",
      value: stats.assignments,
      icon: ClipboardList,
      color: "teal",
    },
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
                  item.label === "Dashboard"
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
              <h1>Dashboard Overview</h1>
            </div>
          </div>

          <div className="admin-user-info">
            <div className="admin-user-avatar">
              <Users size={20} />
            </div>
            <div>
              <strong>{user?.fullName || "Administrator"}</strong>
              <small>Administrator</small>
            </div>
          </div>
        </header>

        <section className="admin-welcome">
          <div>
            <span className="admin-welcome-label">
              ADMINISTRATOR PORTAL
            </span>
            <h2>
              Welcome back, {user?.fullName || "Admin"}!
            </h2>
            <p>
              Manage your QueueLess banking network from one place.
            </p>
          </div>

          <div className="admin-welcome-icon">
            <Landmark size={55} />
          </div>
        </section>

        <section className="admin-stats-section">
          <div className="admin-section-heading">
            <div>
              <h2>System Overview</h2>
              <span>Live data from your database</span>
            </div>

            <button
              className="admin-refresh-button"
              onClick={refreshDashboard}
              disabled={refreshing || loading}
            >
              <RefreshCw
                size={17}
                className={refreshing ? "admin-spinning" : ""}
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {message && (
            <div className="admin-success">
              <CheckCircle size={18} />
              {message}
            </div>
          )}

          {error && (
            <div className="admin-error">
              <AlertCircle size={18} />
              <span>{error}</span>
              <button onClick={refreshDashboard}>
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="admin-loading">
              <RefreshCw size={27} className="admin-spinning" />
              <p>Loading dashboard statistics...</p>
            </div>
          ) : (
            <div className="admin-stats-grid">
              {cards.map((card) => {
                const Icon = card.icon;

                return (
                  <div className="admin-stat-card" key={card.title}>
                    <div className={`admin-stat-icon ${card.color}`}>
                      <Icon size={25} />
                    </div>

                    <div className="admin-stat-details">
                      <p>{card.title}</p>
                      <h3>{card.value}</h3>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="admin-network-section">
          <div className="admin-section-heading">
            <div>
              <h2>Banking Network</h2>
              <span>Overview of your banking infrastructure</span>
            </div>
          </div>

          <div className="admin-network-grid">
            <div className="admin-network-card">
              <div className="admin-network-icon blue">
                <Landmark size={24} />
              </div>
              <h3>{stats.banks}</h3>
              <p>Registered Banks</p>
            </div>

            <div className="admin-network-card">
              <div className="admin-network-icon orange">
                <Building2 size={24} />
              </div>
              <h3>{stats.branches}</h3>
              <p>Bank Branches</p>
            </div>

            <div className="admin-network-card">
              <div className="admin-network-icon purple">
                <Monitor size={24} />
              </div>
              <h3>{stats.counters}</h3>
              <p>Service Counters</p>
            </div>
          </div>
        </section>

        <footer className="admin-footer">
          © 2026 QueueLess. Smart Banking, Less Waiting.
        </footer>
      </main>
    </div>
  );
}

export default AdminDashboard;
