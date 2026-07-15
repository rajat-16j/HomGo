import { useState } from "react";
import { Link } from "react-router-dom";
import { FaBars, FaTimes } from "react-icons/fa";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="navbar">

      {/* ================= LOGO ================= */}

      <div className="logo">
  <Link
    to="/"
    className="logo-link"
    onClick={() => setMenuOpen(false)}
  >
    <img
      src="/images/logo.png"
      alt="HomGo Logo"
      className="logo-img"
    />
  </Link>
</div>

      {/* ================= NAV LINKS ================= */}

      <ul className={menuOpen ? "nav-links active" : "nav-links"}>

        <li>
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
          >
            Home
          </Link>
        </li>

        <li>
          <Link
            to="/services"
            onClick={() => setMenuOpen(false)}
          >
            Services
          </Link>
        </li>

        <li>
          <a
            href="#how-it-works"
            onClick={() => setMenuOpen(false)}
          >
            How It Works
          </a>
        </li>

        <li>
          <a
            href="#reviews"
            onClick={() => setMenuOpen(false)}
          >
            Reviews
          </a>
        </li>

      </ul>

      {/* ================= RIGHT BUTTONS ================= */}

      <div className="navbar-actions">

        <Link
          to="/login"
          className="login-btn"
          onClick={() => setMenuOpen(false)}
        >
          Login
        </Link>

        <Link to="/book-inspection" className="book-btn">
    Book Inspection
</Link>

      </div>

      {/* ================= MOBILE MENU ================= */}

      <div
        className="menu-icon"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <FaTimes /> : <FaBars />}
      </div>

    </nav>
  );
}

export default Navbar;