
import { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import OfflineGame from "./OfflineGame";

const OfflineGuard = () => {
    const [isOnline, setIsOnline] = useState(
        () => navigator.onLine
    );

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
        const currentPath =
            location.pathname + location.search;

        if (isOnline) {
            lastOnlinePath.current = currentPath;
        } else {
            // Prevent navigation while offline
            const previousPath = lastOnlinePath.current;

            if (currentPath !== previousPath) {
                navigate(previousPath, { replace: true });
            }
        }
    }, [location, isOnline, navigate]);

    // Show HomGo offline game
    if (!isOnline) {
        return <OfflineGame />;
    }

    return null;
};

export default OfflineGuard;
