
import "./Adminlayout.css";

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
    }, [navigate]);

    return (
        <div className="admin-layout">

            <AdminSidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
            />

            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                    aria-hidden="true"
                />
            )}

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
