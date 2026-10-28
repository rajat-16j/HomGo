import "./CustomerTopbar.css";

import {
    FaBars,
    FaBell,
    FaSearch,
    FaChevronDown
} from "react-icons/fa";

function CustomerTopbar({ sidebarOpen, setSidebarOpen }) {

    const customerName =
        localStorage.getItem("customerName") ||
        sessionStorage.getItem("customerName") ||
        "Customer";

    return (

        <header className="customer-topbar">

            {/* LEFT */}

            <div className="customer-topbar-left">

                <button
                    className="customer-menu-toggle"
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    type="button"
                >
                    <FaBars />
                </button>

                <div className="customer-search-box">

                    <FaSearch className="customer-search-icon" />

                    <input
                        type="text"
                        placeholder="Search bookings, services..."
                    />

                </div>

            </div>


            {/* RIGHT */}

            <div className="customer-topbar-right">

                <button
                    className="customer-notification"
                    type="button"
                >

                    <FaBell />

                    <span className="customer-notification-badge">
                        0
                    </span>

                </button>


                <div className="customer-profile">

                    <div className="customer-profile-avatar">
                        {customerName.charAt(0).toUpperCase()}
                    </div>

                    <div className="customer-profile-info">

                        <h4>
                            {customerName}
                        </h4>

                        <span>
                            Customer
                        </span>

                    </div>

                    <FaChevronDown />

                </div>

            </div>

        </header>

    );
}

export default CustomerTopbar;