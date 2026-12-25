
import "./AdminSidebar.css";

import { NavLink, useNavigate } from "react-router-dom";

import {
  FaHome,
  FaEnvelope,
  FaCalendarCheck,
  FaFileInvoiceDollar,
  FaUsers,
  FaPaintRoller,
  FaStar,
  FaImages,
  FaUserTie,
  FaMoneyBillWave,
  FaChartBar,
  FaCog,
  FaSignOutAlt,
  FaTimes,
  FaTicketAlt,
} from "react-icons/fa";

function AdminSidebar({
  sidebarOpen,
  setSidebarOpen,
}) {
  const navigate = useNavigate();

  const closeSidebar = () => {
    if (window.innerWidth <= 992) {
      setSidebarOpen(false);
    }
  };

  /* ================= LOGOUT ================= */

  const handleLogout = (e) => {
    e.preventDefault();

    [
      "adminToken",
      "adminRole",
      "adminLoggedIn",
      "adminEmail",
    ].forEach((key) => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });

    setSidebarOpen(false);
    navigate("/login", { replace: true });
  };

  return (
    <aside
      className={
        sidebarOpen
          ? "admin-sidebar open"
          : "admin-sidebar"
      }
    >
      {/*================ LOGO ================*/}

      <div className="sidebar-header">
        <div className="sidebar-logo">
          <h2>
            Hom<span>Go</span>
          </h2>

          <p>ADMIN PANEL</p>
        </div>

        <button
          className="sidebar-close"
          onClick={() => setSidebarOpen(false)}
          type="button"
        >
          <FaTimes />
        </button>
      </div>

      {/*================ MENU ================*/}

      <nav className="sidebar-menu">

        <NavLink
          to="/admin/dashboard"
          className="sidebar-link"
          onClick={closeSidebar}
        >
          <FaHome />
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/admin/enquiries"
          className="sidebar-link"
          onClick={closeSidebar}
        >
          <FaEnvelope />
          <span>Enquiries</span>
        </NavLink>

        {/* SUPPORT TICKETS */}

        <NavLink
          to="/admin/tickets"
          className="sidebar-link"
          onClick={closeSidebar}
        >
          <FaTicketAlt />
          <span>Tickets</span>
        </NavLink>

        {/* BOOKINGS */}

        <NavLink
          to="/admin/bookings"
          className="sidebar-link"
          onClick={closeSidebar}
        >
          <FaCalendarCheck />
          <span>Bookings</span>
        </NavLink>

        {/* NEW: QUOTATIONS */}

        <NavLink
          to="/admin/quotations"
          className="sidebar-link"
          onClick={closeSidebar}
        >
          <FaFileInvoiceDollar />
          <span>Quotations</span>
        </NavLink>

        <NavLink
          to="/admin/customers"
          className="sidebar-link"
          onClick={closeSidebar}
        >
          <FaUsers />
          <span>Users</span>
        </NavLink>

        <NavLink
          to="/admin/services"
          className="sidebar-link"
          onClick={closeSidebar}
        >
          <FaPaintRoller />
          <span>Services</span>
        </NavLink>

        <NavLink
          to="/admin/reviews"
          className="sidebar-link"
          onClick={closeSidebar}
        >
          <FaStar />
          <span>Reviews</span>
        </NavLink>

        <NavLink
          to="/admin/gallery"
          className="sidebar-link"
          onClick={closeSidebar}
        >
          <FaImages />
          <span>Gallery</span>
        </NavLink>

        <NavLink
          to="/admin/painters"
          className="sidebar-link"
          onClick={closeSidebar}
        >
          <FaUserTie />
          <span>Painters</span>
        </NavLink>

        <NavLink
          to="/admin/payments"
          className="sidebar-link"
          onClick={closeSidebar}
        >
          <FaMoneyBillWave />
          <span>Payments</span>
        </NavLink>

        <NavLink
          to="/admin/reports"
          className="sidebar-link"
          onClick={closeSidebar}
        >
          <FaChartBar />
          <span>Reports</span>
        </NavLink>

        <NavLink
          to="/admin/settings"
          className="sidebar-link"
          onClick={closeSidebar}
        >
          <FaCog />
          <span>Settings</span>
        </NavLink>

      </nav>

      {/*================ FOOTER ================*/}

      <div className="sidebar-footer">
        <NavLink
          to="/login"
          className="sidebar-link logout"
          onClick={handleLogout}
        >
          <FaSignOutAlt />
          <span>Logout</span>
        </NavLink>
      </div>

    </aside>
  );
}

export default AdminSidebar;
