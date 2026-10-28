
import "./AdminLayout.css";

import { Outlet, useNavigate } from "react-router-dom";
import { useState, useCallback } from "react";

import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";

import useLogoutOnBack from "../../hooks/useLogoutOnBack";

function AdminLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const navigate = useNavigate();

    useLogoutOnBack("admin");

    const handleLogout = useCallback(() => {
        // Clear admin authentication
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminRole");
        localStorage.removeItem("adminLoggedIn");
        localStorage.removeItem("adminEmail");

        sessionStorage.removeItem("adminToken");
        sessionStorage.removeItem("adminRole");
        sessionStorage.removeItem("adminLoggedIn");
        sessionStorage.removeItem("adminEmail");

        // Redirect to the common login page
        navigate("/login", { replace: true });
    }, [navigate]);

    return (
        <div className="admin-layout">
            {/* Sidebar */}
            <AdminSidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
            />

            {/* Overlay */}
            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                ></div>
            )}

            {/* Main */}
            <div className="admin-main">
                <AdminTopbar
                    sidebarOpen={sidebarOpen}
                    setSidebarOpen={setSidebarOpen}
                    onLogout={handleLogout}
                />

                <main className="admin-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default AdminLayout;
