
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import LogoutButton from "../../components/LogoutButton";
import {
  Clock,
  ArrowLeft,
  User,
  Mail,
  Phone,
  ShieldCheck,
  CalendarDays,
  Hash,
  RefreshCw,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadProfile = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");
    setMessage("");

    try {
      const response = await api.get("/auth/profile");
      setProfile(response.data);

      if (isRefresh) {
        setMessage("Profile information refreshed successfully.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (isRefresh
            ? "Unable to refresh profile."
            : "Unable to load profile.")
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

 useEffect(() => {
  const timer = Promise.resolve().then(() => loadProfile());

  return () => {
    timer.catch(() => {});
  };
}, []);
  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleString();
  };

  return (
    <div className="profile-page">
      <header className="profile-header">
        <div className="profile-brand">
          <Clock size={27} />
          <h2>QueueLess</h2>
        </div>
        <LogoutButton />
      </header>

      <main className="profile-container">
        <button
          className="profile-back"
          onClick={() => navigate("/customer/dashboard")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="profile-heading">
          <p>CUSTOMER PORTAL</p>
          <h1>My Profile</h1>
          <span>
            View your registered account information.
          </span>
        </div>

        {message && (
          <div className="profile-success">
            <CheckCircle size={18} />
            {message}
          </div>
        )}

        {loading && (
          <div className="profile-loading">
            <RefreshCw className="profile-spinner" size={25} />
            <p>Loading your profile...</p>
          </div>
        )}

        {!loading && error && (
          <div className="profile-error">
            <AlertCircle size={20} />
            <span>{error}</span>
            <button onClick={() => loadProfile()}>
              <RefreshCw size={16} />
              Retry
            </button>
          </div>
        )}

        {!loading && !error && profile && (
          <div className="profile-card">
            <div className="profile-card-top">
              <div className="profile-avatar">
                <User size={42} />
              </div>

              <h2>{profile.fullName || "Customer"}</h2>

              <span className="profile-role">
                {profile.role || "CUSTOMER"}
              </span>

              <p className="profile-subtitle">
                QueueLess Registered Account
              </p>
            </div>

            <div className="profile-divider" />

            <div className="profile-information">
              <div className="profile-item">
                <div className="profile-item-icon blue">
                  <Hash size={21} />
                </div>
                <div>
                  <span>Customer ID</span>
                  <h3>{profile.userId ?? "Not available"}</h3>
                </div>
              </div>

              <div className="profile-item">
                <div className="profile-item-icon purple">
                  <User size={21} />
                </div>
                <div>
                  <span>Full Name</span>
                  <h3>{profile.fullName || "Not available"}</h3>
                </div>
              </div>

              <div className="profile-item">
                <div className="profile-item-icon green">
                  <Mail size={21} />
                </div>
                <div>
                  <span>Email Address</span>
                  <h3>{profile.email || "Not available"}</h3>
                </div>
              </div>

              <div className="profile-item">
                <div className="profile-item-icon orange">
                  <Phone size={21} />
                </div>
                <div>
                  <span>Phone Number</span>
                  <h3>{profile.phone || "Not available"}</h3>
                </div>
              </div>

              <div className="profile-item">
                <div className="profile-item-icon teal">
                  <ShieldCheck size={21} />
                </div>
                <div>
                  <span>Account Role</span>
                  <h3>{profile.role || "Not available"}</h3>
                </div>
              </div>

              <div className="profile-item">
                <div className="profile-item-icon pink">
                  <CalendarDays size={21} />
                </div>
                <div>
                  <span>Registered On</span>
                  <h3>{formatDate(profile.createdAt)}</h3>
                </div>
              </div>
            </div>

            <button
              className="profile-refresh"
              onClick={() => loadProfile(true)}
              disabled={refreshing}
            >
              <RefreshCw
                size={17}
                className={refreshing ? "profile-spinner" : ""}
              />
              {refreshing ? "Refreshing..." : "Refresh Profile"}
            </button>
          </div>
        )}
      </main>

      <footer className="profile-footer">
        © 2026 QueueLess. Smart Banking, Less Waiting.
      </footer>
    </div>
  );
}

export default Profile;
