
import { useEffect } from "react";

function useLogoutOnBack(type) {
    useEffect(() => {
        const isCustomer = type === "customer";
        const isPainter = type === "painter";

        const prefix = isCustomer
            ? "customer"
            : isPainter
                ? "painter"
                : "admin";

        const loggedInKey = `${prefix}LoggedIn`;

        const clearSession = () => {
            const keys = isCustomer
                ? [
                    "customerToken",
                    "customerLoggedIn",
                    "customerId",
                    "customerName",
                    "customerEmail",
                    "customerPhone",
                    "customerRole",
                ]
                : isPainter
                    ? [
                        "painterToken",
                        "painterRole",
                        "painterId",
                        "painterName",
                        "painterEmail",
                    ]
                    : [
                        "adminToken",
                        "adminLoggedIn",
                        "adminEmail",
                        "adminRole",
                    ];

            keys.forEach((key) => {
                localStorage.removeItem(key);
                sessionStorage.removeItem(key);
            });
        };

        const handleBack = () => {
            const isLoggedIn =
                localStorage.getItem(loggedInKey) === "true" ||
                sessionStorage.getItem(loggedInKey) === "true" ||
                (
                    isPainter &&
                    (
                        !!localStorage.getItem("painterToken") ||
                        !!sessionStorage.getItem("painterToken")
                    )
                );

            if (!isLoggedIn) {
                return;
            }

            const shouldLogout = window.confirm(
                "Do you want to go back? You will be logged out."
            );

            if (!shouldLogout) {
                window.history.pushState(
                    null,
                    "",
                    window.location.href
                );
                return;
            }

            clearSession();

            // All roles return to the common login page.
            window.location.replace("/login");
        };

        window.history.pushState(
            null,
            "",
            window.location.href
        );

        window.addEventListener("popstate", handleBack);

        return () => {
            window.removeEventListener("popstate", handleBack);
        };
    }, [type]);
}

export default useLogoutOnBack;
