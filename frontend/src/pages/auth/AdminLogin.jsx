
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Clock, ShieldCheck, ArrowLeft } from "lucide-react";
import { useAuth } from "../../context/useAuth";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login, loading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const user = await login(email, password);

      if (user.role !== "ADMIN") {
        setError("Access denied. Admin account required.");
        return;
      }

      navigate("/admin/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Invalid email or password."
      );
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-back">
          <ArrowLeft size={18} /> Back to Home
        </Link>

        <div className="auth-logo">
          <Clock size={30} />
          <h2>QueueLess</h2>
        </div>

        <div className="auth-heading">
          <div className="auth-icon">
            <ShieldCheck size={25} />
          </div>
          <h1>Admin Login</h1>
          <p>Access the QueueLess administration panel.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <div className="auth-error">{error}</div>}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Admin Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
