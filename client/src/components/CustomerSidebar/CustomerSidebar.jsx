import "./CustomerSidebar.css";

import { NavLink, useNavigate } from "react-router-dom";

import {
    FaHome,
    FaCalendarCheck,
    FaClipboardList,
    FaUser,
    FaBell,
    FaSignOutAlt,
    FaTimes,
} from "react-icons/fa";

function CustomerSidebar({
    sidebarOpen,
    setSidebarOpen,
}) {

    const navigate = useNavigate();


    const closeSidebar = () => {

        if (window.innerWidth <= 992) {

            setSidebarOpen(false);

        }

    };


    const handleLogout = () => {

        localStorage.removeItem("customerToken");
        localStorage.removeItem("customerLoggedIn");
        localStorage.removeItem("customerId");
        localStorage.removeItem("customerName");
        localStorage.removeItem("customerEmail");
        localStorage.removeItem("customerPhone");
        localStorage.removeItem("customerRole");

        sessionStorage.removeItem("customerToken");
        sessionStorage.removeItem("customerLoggedIn");
        sessionStorage.removeItem("customerId");
        sessionStorage.removeItem("customerName");
        sessionStorage.removeItem("customerEmail");
        sessionStorage.removeItem("customerPhone");
        sessionStorage.removeItem("customerRole");

        setSidebarOpen(false);

        navigate("/login");

    };


    return (

        <aside
            className={
                sidebarOpen
                    ? "customer-sidebar open"
                    : "customer-sidebar"
            }
        >


            {/* ================= HEADER ================= */}

            <div className="customer-sidebar-header">

                <div className="customer-sidebar-logo">

                    <h2>
                        Hom<span>Go</span>
                    </h2>

                    <p>
                        CUSTOMER PORTAL
                    </p>

                </div>


                <button
                    className="customer-sidebar-close"
                    onClick={() =>
                        setSidebarOpen(false)
                    }
                    type="button"
                >

                    <FaTimes />

                </button>

            </div>


            {/* ================= MENU ================= */}

            <nav className="customer-sidebar-menu">


                <NavLink
                    to="/customer/dashboard"
                    className="customer-sidebar-link"
                    onClick={closeSidebar}
                >

                    <FaHome />

                    <span>
                        Dashboard
                    </span>

                </NavLink>


                <NavLink
                    to="/customer/bookings"
                    className="customer-sidebar-link"
                    onClick={closeSidebar}
                >

                    <FaClipboardList />

                    <span>
                        My Bookings
                    </span>

                </NavLink>


                <NavLink
                    to="/customer/inspection"
                    className="customer-sidebar-link"
                    onClick={closeSidebar}
                >

                    <FaCalendarCheck />

                    <span>
                        Upcoming Inspection
                    </span>

                </NavLink>


                <NavLink
                    to="/customer/profile"
                    className="customer-sidebar-link"
                    onClick={closeSidebar}
                >

                    <FaUser />

                    <span>
                        My Profile
                    </span>

                </NavLink>


                <NavLink
                    to="/customer/notifications"
                    className="customer-sidebar-link"
                    onClick={closeSidebar}
                >

                    <FaBell />

                    <span>
                        Notifications
                    </span>

                </NavLink>


            </nav>


            {/* ================= FOOTER ================= */}

            <div className="customer-sidebar-footer">

                <button
                    type="button"
                    className="customer-sidebar-link customer-logout"
                    onClick={handleLogout}
                >

                    <FaSignOutAlt />

                    <span>
                        Logout
                    </span>

                </button>

            </div>


        </aside>

    );

}

export default CustomerSidebar;