
import { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const OfflineGuard = () => {
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    const location = useLocation();
    const navigate = useNavigate();

    const lastOnlinePath = useRef(
        location.pathname + location.search
    );

    // Detect internet connection changes
    useEffect(() => {

        const handleOnline = () => {
            setIsOnline(true);
        };

        const handleOffline = () => {
            setIsOnline(false);
        };

        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);

        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
        };

    }, []);

    // Remember the last page visited while online
    useEffect(() => {

        if (isOnline) {
            lastOnlinePath.current =
                location.pathname + location.search;
        } else {
            // Prevent navigation while offline
            const previousPath = lastOnlinePath.current;

            const currentPath =
                location.pathname + location.search;

            if (currentPath !== previousPath) {
                navigate(previousPath, { replace: true });
            }
        }

    }, [location, isOnline, navigate]);

    // Show offline screen
    if (!isOnline) {
        return (
            <div className="offline-overlay">
                <div className="offline-box">
                    <div className="offline-icon">📡</div>

                    <h2>No Internet Connection</h2>

                    <p>
                        You are currently offline.
                        Please check your internet connection
                        to continue using HomGo.
                    </p>

                    <span className="offline-status">
                        Waiting for connection...
                    </span>
                </div>
            </div>
        );
    }

    return null;
};

export default OfflineGuard;
