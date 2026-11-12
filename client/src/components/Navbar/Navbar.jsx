
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FaBars,
  FaTimes,
  FaChevronDown,
  FaUser,
  FaUserCircle,
  FaClipboardList,
  FaCalendarCheck,
  FaPaintBrush,
  FaBell,
  FaUserCog,
  FaHeadset,
  FaSignOutAlt,
} from "react-icons/fa";

import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const [customer, setCustomer] = useState({
    loggedIn: false,
    name: "",
  });

  const accountRef = useRef(null);

  const closeMenu = () => setMenuOpen(false);

  // Read customer authentication.
  const readCustomerAuth = () => {
    const token =
      localStorage.getItem("customerToken") ||
      sessionStorage.getItem("customerToken");

    const role =
      localStorage.getItem("customerRole") ||
      sessionStorage.getItem("customerRole");

    const name =
      localStorage.getItem("customerName") ||
      sessionStorage.getItem("customerName");

    if (token && role !== "admin" && role !== "painter") {
      setCustomer({
        loggedIn: true,
        name: name || "My Account",
      });
    } else {
      setCustomer({
        loggedIn: false,
        name: "",
      });
    }
  };

  useEffect(() => {
    readCustomerAuth();

    const handleStorageChange = () => {
      readCustomerAuth();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("focus", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("focus", handleStorageChange);
    };
  }, []);

  // Close account dropdown when clicking outside.
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target)
      ) {
        setAccountOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  // Sync profile photo updates.
  const [profilePhoto, setProfilePhoto] = useState(
    () =>
      localStorage.getItem("customerProfilePhoto") ||
      sessionStorage.getItem("customerProfilePhoto") ||
      ""
  );

  useEffect(() => {
    const syncProfilePhoto = (event) => {
      const photo =
        event?.detail?.photo ??
        localStorage.getItem("customerProfilePhoto") ??
        sessionStorage.getItem("customerProfilePhoto") ??
        "";

      setProfilePhoto(photo);
    };

    window.addEventListener(
      "customerProfilePhotoUpdated",
      syncProfilePhoto
    );
    window.addEventListener("storage", syncProfilePhoto);

    return () => {
      window.removeEventListener(
        "customerProfilePhotoUpdated",
        syncProfilePhoto
      );
      window.removeEventListener("storage", syncProfilePhoto);
    };
  }, []);

  // Logout.
  const handleLogout = () => {
    const keys = [
      "customerToken",
      "customerLoggedIn",
      "customerId",
      "customerName",
      "customerEmail",
      "customerPhone",
      "customerRole",
      "customerProfilePhoto",
    ];

    [localStorage, sessionStorage].forEach((storage) => {
      keys.forEach((key) => storage.removeItem(key));
    });

    setCustomer({
      loggedIn: false,
      name: "",
    });

    setProfilePhoto("");
    setAccountOpen(false);
    setMenuOpen(false);

    navigate("/", { replace: true });
  };

  const accountItems = [
    {
      label: "My Bookings",
      path: "/customer/bookings",
      icon: <FaClipboardList />,
    },
    {
      label: "My Inspections",
      path: "/customer/inspections",
      icon: <FaCalendarCheck />,
    },
    {
      label: "My Painters",
      path: "/customer/painters",
      icon: <FaPaintBrush />,
    },
    {
      label: "Notifications",
      path: "/customer/notifications",
      icon: <FaBell />,
    },
    {
      label: "Help & Support",
      path: "/customer/support",
      icon: <FaHeadset />,
    },
  ];

  const handleAccountNavigation = () => {
    setAccountOpen(false);
    setMenuOpen(false);
  };

  // Shared customer profile link for mobile.
  const mobileProfileLink = (
    <Link
      to="/customer/profile"
      onClick={handleAccountNavigation}
      className="mobile-account-link"
    >
      <FaUserCog />
      <span>View Your Profile</span>
    </Link>
  );

  return (
    <nav className="navbar">
      {/* LOGO */}
      <div className="logo">
        <Link
          to="/"
          className="logo-link"
          onClick={closeMenu}
        >
          <img
            src="/images/logo.png"
            alt="HomGo Logo"
            className="logo-img"
          />
        </Link>
      </div>

      {/* MAIN NAVIGATION */}
      <ul className={menuOpen ? "nav-links active" : "nav-links"}>
        <li>
          <Link to="/" onClick={closeMenu}>
            Home
          </Link>
        </li>

        <li>
          <Link to="/services" onClick={closeMenu}>
            Services
          </Link>
        </li>

        <li>
          <Link to="/how-it-works" onClick={closeMenu}>
            How It Works
          </Link>
        </li>

        <li>
          <Link to="/reviews" onClick={closeMenu}>
            Reviews
          </Link>
        </li>

        <li>
          <Link to="/contact-us" onClick={closeMenu}>
            Contact Us
          </Link>
        </li>

        <li>
          <Link to="/about-homgo" onClick={closeMenu}>
            About HomGo
          </Link>
        </li>

        {/* MOBILE CUSTOMER ACCOUNT */}
        {customer.loggedIn && (
          <li className="mobile-only mobile-account-section">
            <div className="mobile-customer-heading">
              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt="Profile"
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                <FaUserCircle />
              )}

              <span>Hello, {customer.name}</span>
            </div>

            {/* ADDED: VIEW YOUR PROFILE */}
            {mobileProfileLink}

            {accountItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={handleAccountNavigation}
                className="mobile-account-link"
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}

            <button
              type="button"
              className="mobile-account-link mobile-logout"
              onClick={handleLogout}
            >
              <FaSignOutAlt />
              <span>Logout</span>
            </button>
          </li>
        )}

        {/* MOBILE LOGIN FOR GUESTS */}
        {!customer.loggedIn && (
          <li className="mobile-only">
            <Link to="/login" onClick={closeMenu}>
              <FaUser />
              Login
            </Link>
          </li>
        )}

        {/* MOBILE BOOK INSPECTION */}
        <li className="mobile-only">
          <Link
            to="/book-inspection"
            className="mobile-book-btn"
            onClick={closeMenu}
          >
            Book Inspection
          </Link>
        </li>
      </ul>

      {/* RIGHT SIDE ACTIONS */}
      <div className="navbar-actions">
        {/* GUEST LOGIN */}
        {!customer.loggedIn && (
          <div className="login-dropdown">
            <button
              type="button"
              className="login-btn"
              onClick={() =>
                setAccountOpen((previous) => !previous)
              }
              aria-expanded={accountOpen}
            >
              Login
              <FaChevronDown
                className={`dropdown-arrow ${
                  accountOpen ? "rotated" : ""
                }`}
              />
            </button>

            <div
              className={`dropdown-menu ${
                accountOpen ? "dropdown-visible" : ""
              }`}
            >
              <Link
                to="/login"
                className="dropdown-item"
                onClick={handleAccountNavigation}
              >
                <FaUser />
                Login
              </Link>
            </div>
          </div>
        )}

        {/* DESKTOP CUSTOMER ACCOUNT */}
        {customer.loggedIn && (
          <div
            className="login-dropdown account-dropdown"
            ref={accountRef}
            onMouseEnter={() => setAccountOpen(true)}
            onMouseLeave={() => setAccountOpen(false)}
          >
            <button
              type="button"
              className="login-btn customer-account-btn"
              onClick={() =>
                setAccountOpen((previous) => !previous)
              }
              aria-expanded={accountOpen}
              aria-haspopup="true"
            >
              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt="Profile"
                  className="customer-avatar"
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                <FaUserCircle className="customer-avatar" />
              )}

              <span className="customer-name">
                {customer.name}
              </span>

              <FaChevronDown
                className={`dropdown-arrow ${
                  accountOpen ? "rotated" : ""
                }`}
              />
            </button>

            <div
              className={`dropdown-menu account-menu ${
                accountOpen ? "dropdown-visible" : ""
              }`}
            >
              <div className="account-menu-header">
                {profilePhoto ? (
                  <img
                    src={profilePhoto}
                    alt="Profile"
                    className="account-header-avatar"
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: "50%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <FaUserCircle className="account-header-avatar" />
                )}

                <div>
                  <span className="account-greeting">
                    Hello,
                  </span>

                  <strong>{customer.name}</strong>

                  <Link
                    to="/customer/profile"
                    onClick={handleAccountNavigation}
                  >
                    View Your Profile
                  </Link>
                </div>
              </div>

              <div className="account-menu-items">
                {accountItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className="dropdown-item account-item"
                    onClick={handleAccountNavigation}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>

              <button
                type="button"
                className="dropdown-item account-logout"
                onClick={handleLogout}
              >
                <FaSignOutAlt />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}

        {/* DESKTOP BOOK INSPECTION */}
        <Link
          to="/book-inspection"
          className="book-btn"
          onClick={closeMenu}
        >
          Book Inspection
        </Link>
      </div>

      {/* MOBILE MENU ICON */}
      <button
        type="button"
        className="menu-icon"
        onClick={() =>
          setMenuOpen((previous) => !previous)
        }
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
      >
        {menuOpen ? <FaTimes /> : <FaBars />}
      </button>
    </nav>
  );
}

export default Navbar;
