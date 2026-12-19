
import { Link } from "react-router-dom";
import { Clock, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        <span className="brand-icon">
          <Clock size={25} />
        </span>
        <span>QueueLess</span>
      </Link>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X /> : <Menu />}
      </button>

      <div className={`nav-links ${menuOpen ? "active" : ""}`}>
        <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
        <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
        <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>

        <Link to="/customer/login" className="nav-login">
          Customer Login
        </Link>

        <Link to="/staff/login" className="nav-login">
          Staff Login
        </Link>
        <Link to="/admin/login" className="nav-login">
  Admin Login
</Link>
        <Link to="/register" className="nav-register">
          Get Started
        </Link>
      </div>
    </nav>
  );
}
