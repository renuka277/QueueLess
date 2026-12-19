
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import LogoutButton from "../../components/LogoutButton";
import {
  Clock,
  Ticket,
  History,
  Bell,
  User,
  PlusCircle,
  ArrowRight,
  Building2,
  ShieldCheck,
} from "lucide-react";

function CustomerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    {
      title: "Generate Token",
      description: "Book a digital token for your banking service.",
      icon: <PlusCircle size={27} />,
      action: () => navigate("/customer/select-bank"),
      color: "blue",
    },
    {
      title: "My Active Tokens",
      description: "Track your queue position and waiting time.",
      icon: <Ticket size={27} />,
      action: () => navigate("/customer/my-tokens"),
      color: "green",
    },
    {
      title: "Token History",
      description: "View your previous banking visits.",
      icon: <History size={27} />,
      action: () => navigate("/customer/history"),
      color: "purple",
    },
    {
      title: "Notifications",
      description: "Stay updated with queue alerts and messages.",
      icon: <Bell size={27} />,
      action: () => navigate("/customer/notifications"),
      color: "orange",
    },
    {
      title: "My Profile",
      description: "View your personal account information.",
      icon: <User size={27} />,
      action: () => navigate("/customer/profile"),
      color: "teal",
    },
  ];

  return (
    <div className="customer-dashboard">
      <header className="customer-header">
        <div className="customer-brand">
          <div className="customer-brand-icon">
            <Clock size={25} />
          </div>
          <div>
            <h2>QueueLess</h2>
            <span>Smart Banking Queue System</span>
          </div>
        </div>

        <div className="customer-header-right">
          <div className="customer-user-info">
            <div className="customer-avatar">
              {user?.fullName?.charAt(0)?.toUpperCase() || "C"}
            </div>
            <span>{user?.fullName}</span>
          </div>
          <LogoutButton />
        </div>
      </header>

      <main className="customer-main">
        <section className="customer-welcome">
          <div className="customer-welcome-content">
            <p className="customer-label">
              <ShieldCheck size={15} />
              CUSTOMER PORTAL
            </p>

            <h1>
              Welcome back, {user?.fullName?.split(" ")[0]}!
            </h1>

            <p>
              Your banking visits, simplified. Generate a token,
              track your queue and save valuable time.
            </p>

            <button
              className="customer-primary-action"
              onClick={() => navigate("/customer/select-bank")}
            >
              Generate New Token
              <ArrowRight size={18} />
            </button>
          </div>

          <div className="customer-welcome-illustration">
            <div className="customer-illustration-circle">
              <Building2 size={65} />
            </div>
            <div className="customer-illustration-clock">
              <Clock size={24} />
              <span>Save your time</span>
            </div>
          </div>
        </section>

        <section className="customer-section">
          <div className="customer-section-heading">
            <div>
              <h2>Your Dashboard</h2>
              <p className="customer-subtitle">
                Everything you need for a convenient banking visit.
              </p>
            </div>
          </div>

          <div className="customer-menu-grid">
            {menuItems.map((item) => (
              <button
                className="customer-menu-card"
                key={item.title}
                onClick={item.action}
              >
                <div className={`customer-menu-icon ${item.color}`}>
                  {item.icon}
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <span className="customer-card-link">
                  Open <ArrowRight size={16} />
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="customer-info-banner">
          <div className="customer-info-icon">
            <Clock size={25} />
          </div>
          <div>
            <h3>Spend less time waiting</h3>
            <p>
              Generate your digital token and monitor your queue
              status from anywhere.
            </p>
          </div>
        </section>
      </main>

      <footer className="customer-footer">
        <p>© 2026 QueueLess. Smart Banking Queue Management.</p>
      </footer>
    </div>
  );
}

export default CustomerDashboard;
