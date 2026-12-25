import { FaBell, FaUserCircle } from "react-icons/fa";

import "./CustomerHeader.css";

function CustomerHeader() {

    const customerName =
        localStorage.getItem("customerName") ||
        sessionStorage.getItem("customerName") ||
        "Customer";

    return (

        <header className="customer-header">

            {/* PAGE TITLE */}

            <div className="customer-header-left">

                <h1>
                    Customer Dashboard
                </h1>

                <p>
                    Manage your HomGo services and bookings
                </p>

            </div>


            {/* RIGHT SIDE */}

            <div className="customer-header-right">

                <button
                    type="button"
                    className="customer-notification-btn"
                >

                    <FaBell />

                    <span className="notification-dot"></span>

                </button>


                <div className="customer-header-profile">

                    <FaUserCircle />

                    <div>

                        <strong>
                            {customerName}
                        </strong>

                        <span>
                            Customer
                        </span>

                    </div>

                </div>

            </div>

        </header>

    );
}

export default CustomerHeader;