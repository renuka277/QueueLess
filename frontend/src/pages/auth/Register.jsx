
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus, Clock, ArrowLeft } from "lucide-react";
import api from "../../services/api";

export default function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^[0-9]{10}$/.test(formData.phone)) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/register", formData);

      alert("Registration successful! Please log in.");
      navigate("/customer/login");
    } catch (err) {
  console.error("Registration Error:", err);
  console.error("Backend Response:", err.response?.data);

  const data = err.response?.data;

  setError(
    data?.message ||
    data?.detail ||
    data?.error ||
    JSON.stringify(data) ||
    err.message ||
    "Registration failed."
  );
}finally {
      setLoading(false);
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
            <UserPlus size={25} />
          </div>
          <h1>Create Account</h1>
          <p>Register to start using QueueLess.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Full Name</label>
          <input
            type="text"
            name="fullName"
            placeholder="Enter your full name"
            value={formData.fullName}
            onChange={handleChange}
            maxLength={150}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>Phone Number</label>
          <input
            type="tel"
            name="phone"
            placeholder="Enter 10-digit phone number"
            value={formData.phone}
            onChange={handleChange}
            maxLength={10}
            pattern="[0-9]{10}"
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Minimum 8 characters"
            value={formData.password}
            onChange={handleChange}
            minLength={8}
            required
          />

          {error && <div className="auth-error">{error}</div>}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{" "}
          <Link to="/customer/login">Login</Link>
        </p>
      </div>
    </div>
  );
}
