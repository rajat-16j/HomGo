
import "./AdminTopbar.css";

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    FaBell,
    FaSearch,
    FaChevronDown,
    FaUser,
    FaCog,
    FaSignOutAlt,
    FaCalendarCheck,
    FaUsers,
    FaTimes,
    FaCamera,
    FaBars,
} from "react-icons/fa";

const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const PROFILE_PHOTO_KEY = "homgo_admin_profile";
const PROFILE_UPDATED_EVENT = "homgo-profile-updated";

/* ================= TOKEN ================= */

function getToken() {
    return (
        localStorage.getItem("adminToken") ||
        sessionStorage.getItem("adminToken") ||
        ""
    );
}

/* ================= STORAGE ================= */

function getStoredValue(keys) {
    for (const key of keys) {
        const value =
            localStorage.getItem(key) ||
            sessionStorage.getItem(key);

        if (value && value !== "undefined" && value !== "null") {
            return value;
        }
    }

    return "";
}

/* ================= ARRAY HELPER ================= */

function getArray(data, keys) {
    if (Array.isArray(data)) return data;

    for (const key of keys) {
        if (Array.isArray(data?.[key])) {
            return data[key];
        }
    }

    return [];
}

/* ================= PROFILE PHOTO ================= */

function readProfilePhoto() {
    try {
        return localStorage.getItem(PROFILE_PHOTO_KEY) || "";
    } catch (error) {
        console.error("Could not read admin profile photo:", error);
        return "";
    }
}

/* ================= TOPBAR ================= */

function AdminTopbar({
    sidebarOpen,
    setSidebarOpen,
    onLogout,
}) {
    const navigate = useNavigate();

    const wrapperRef = useRef(null);
    const photoInputRef = useRef(null);

    const [search, setSearch] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchError, setSearchError] = useState("");
    const [searchOpen, setSearchOpen] = useState(false);

    const [profileOpen, setProfileOpen] = useState(false);
    const [adminPhoto, setAdminPhoto] = useState(readProfilePhoto);
    const [photoError, setPhotoError] = useState("");

    /* ================= ADMIN DETAILS ================= */

    const adminName =
        getStoredValue([
            "homgo_admin_first_name",
            "adminName",
            "adminFullName",
            "fullName",
        ]) || "Rajat";

    const adminLastName = getStoredValue([
        "homgo_admin_last_name",
    ]);

    const displayName = [
        adminName,
        adminLastName,
    ].filter(Boolean).join(" ");

    const adminEmail =
        getStoredValue([
            "homgo_admin_email",
            "adminEmail",
            "email",
        ]) || "";

    /* ================= PROFILE PHOTO SYNC ================= */

    useEffect(() => {
        const syncProfilePhoto = () => {
            setAdminPhoto(readProfilePhoto());
            setPhotoError("");
        };

        window.addEventListener(
            PROFILE_UPDATED_EVENT,
            syncProfilePhoto
        );

        window.addEventListener("storage", syncProfilePhoto);

        syncProfilePhoto();

        return () => {
            window.removeEventListener(
                PROFILE_UPDATED_EVENT,
                syncProfilePhoto
            );

            window.removeEventListener(
                "storage",
                syncProfilePhoto
            );
        };
    }, []);

    /* ================= CLOSE OUTSIDE MENUS ================= */

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (!wrapperRef.current?.contains(event.target)) {
                setProfileOpen(false);
                setSearchOpen(false);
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

    /* ================= SEARCH USERS AND BOOKINGS ================= */

    useEffect(() => {
        const keyword = search.trim();

        if (keyword.length < 2) {
            setSearchResults([]);
            setSearchError("");
            setSearchLoading(false);
            return;
        }

        let cancelled = false;

        const timer = setTimeout(async () => {
            setSearchLoading(true);
            setSearchError("");

            try {
                const token = getToken();

                if (!token) {
                    throw new Error("Please log in again to search.");
                }

                const headers = {
                    Authorization: `Bearer ${token}`,
                };

                const encodedSearch = encodeURIComponent(keyword);

                const [usersResponse, bookingsResponse] =
                    await Promise.all([
                        fetch(
                            `${API_URL}/users/admin/all?search=${encodedSearch}`,
                            { headers }
                        ),
                        fetch(
                            `${API_URL}/bookings?search=${encodedSearch}`,
                            { headers }
                        ),
                    ]);

                const usersContentType =
                    usersResponse.headers.get("content-type") || "";

                if (!usersContentType.includes("application/json")) {
                    throw new Error(
                        "The users API did not return JSON. Check your API URL."
                    );
                }

                const usersData = await usersResponse.json();

                if (!usersResponse.ok || !usersData.success) {
                    throw new Error(
                        usersData.message || "Could not search users."
                    );
                }

                const users = getArray(usersData, [
                    "users",
                    "data",
                ]);

                let bookings = [];

                if (bookingsResponse.ok) {
                    const bookingContentType =
                        bookingsResponse.headers.get("content-type") || "";

                    if (bookingContentType.includes("application/json")) {
                        const bookingsData =
                            await bookingsResponse.json();

                        bookings = getArray(bookingsData, [
                            "bookings",
                            "data",
                            "results",
                        ]);
                    }
                }

                const results = [];

                users.slice(0, 5).forEach((user) => {
                    results.push({
                        id: user._id || user.id,
                        title:
                            user.fullName ||
                            user.name ||
                            "Registered user",
                        subtitle: user.email || user.phone || "",
                        type: "User",
                        icon: "user",
                        path: "/admin/customers",
                    });
                });

                bookings.slice(0, 5).forEach((booking, index) => {
                    results.push({
                        id:
                            booking._id ||
                            booking.id ||
                            booking.bookingId ||
                            index,
                        title:
                            booking.user?.fullName ||
                            booking.customer?.fullName ||
                            booking.customerName ||
                            booking.fullName ||
                            "Booking",
                        subtitle: [
                            booking.bookingId,
                            booking.service?.name ||
                                booking.serviceName ||
                                (typeof booking.service === "string"
                                    ? booking.service
                                    : ""),
                            booking.status,
                        ]
                            .filter(Boolean)
                            .join(" · "),
                        type: "Booking",
                        icon: "booking",
                        path: "/admin/bookings",
                    });
                });

                if (!cancelled) {
                    setSearchResults(results.slice(0, 8));
                }
            } catch (error) {
                if (!cancelled) {
                    setSearchResults([]);
                    setSearchError(
                        error.message || "Search failed."
                    );
                }
            } finally {
                if (!cancelled) {
                    setSearchLoading(false);
                }
            }
        }, 350);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [search]);

    /* ================= HAMBURGER MENU ================= */

    const toggleSidebar = () => {
        setSidebarOpen((previous) => !previous);
        setProfileOpen(false);
        setSearchOpen(false);
    };

    /* ================= CHANGE PROFILE PHOTO ================= */

    const handlePhotoChange = (event) => {
        const file = event.target.files?.[0];

        event.target.value = "";

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            setPhotoError("Choose a JPG, PNG or WEBP image.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setPhotoError("Image size must be less than 5 MB.");
            return;
        }

        setPhotoError("");

        const reader = new FileReader();

        reader.onload = () => {
            const imageData = reader.result;

            if (
                typeof imageData !== "string" ||
                !imageData.startsWith("data:image/")
            ) {
                setPhotoError("Could not load the selected image.");
                return;
            }

            try {
                localStorage.setItem(
                    PROFILE_PHOTO_KEY,
                    imageData
                );

                setAdminPhoto(imageData);
                setPhotoError("");

                window.dispatchEvent(
                    new Event(PROFILE_UPDATED_EVENT)
                );
            } catch (error) {
                console.error(
                    "Could not save admin profile photo:",
                    error
                );

                setPhotoError(
                    "Could not save the photo. Try a smaller image."
                );
            }
        };

        reader.onerror = () => {
            setPhotoError("Could not read the selected image.");
        };

        reader.readAsDataURL(file);
    };

    /* ================= REMOVE PROFILE PHOTO ================= */

    const handleRemovePhoto = () => {
        try {
            localStorage.removeItem(PROFILE_PHOTO_KEY);

            setAdminPhoto("");
            setPhotoError("");

            window.dispatchEvent(
                new Event(PROFILE_UPDATED_EVENT)
            );
        } catch (error) {
            console.error(
                "Could not remove admin profile photo:",
                error
            );

            setPhotoError("Could not remove the profile photo.");
        }
    };

    /* ================= LOGOUT ================= */

    const handleLogout = () => {
        [
            "adminToken",
            "adminRole",
            "adminLoggedIn",
            "adminEmail",
            "adminName",
            "adminFullName",
        ].forEach((key) => {
            localStorage.removeItem(key);
            sessionStorage.removeItem(key);
        });

        setProfileOpen(false);

        if (onLogout) {
            onLogout();
        } else {
            navigate("/login", { replace: true });
        }
    };

    /* ================= SELECT SEARCH RESULT ================= */

    const selectResult = (result) => {
        setSearchOpen(false);
        setSearch("");
        navigate(result.path);
    };

    /* ================= JSX ================= */

    return (
        <header className="admin-topbar" ref={wrapperRef}>

            {/* LEFT SECTION */}

            <div className="topbar-left">

                {/* HAMBURGER BUTTON */}

                <button
                    type="button"
                    className="admin-menu-toggle"
                    onClick={toggleSidebar}
                    aria-label="Toggle admin navigation"
                    aria-expanded={sidebarOpen}
                >
                    <FaBars />
                </button>

                {/* SEARCH */}

                <div className="search-box topbar-search">

                    <FaSearch className="search-icon" />

                    <input
                        type="search"
                        placeholder="Search bookings, users..."
                        value={search}
                        onFocus={() => {
                            setSearchOpen(true);
                            setProfileOpen(false);
                        }}
                        onChange={(event) => {
                            setSearch(event.target.value);
                            setSearchOpen(true);
                        }}
                        aria-label="Search bookings and users"
                        aria-expanded={searchOpen}
                    />

                    {search && (
                        <button
                            type="button"
                            className="search-clear"
                            onClick={() => {
                                setSearch("");
                                setSearchOpen(true);
                            }}
                            aria-label="Clear search"
                        >
                            <FaTimes />
                        </button>
                    )}

                    {searchOpen && search.trim().length >= 2 && (
                        <div className="topbar-search-results">

                            {searchLoading ? (
                                <p className="topbar-search-message">
                                    Searching...
                                </p>
                            ) : searchError ? (
                                <p className="topbar-search-message search-error">
                                    {searchError}
                                </p>
                            ) : searchResults.length === 0 ? (
                                <p className="topbar-search-message">
                                    No matching users or bookings found.
                                </p>
                            ) : (
                                searchResults.map((result, index) => (
                                    <button
                                        type="button"
                                        className="topbar-search-result"
                                        key={`${result.type}-${result.id || index}`}
                                        onClick={() => selectResult(result)}
                                    >
                                        <span className="topbar-result-icon">
                                            {result.icon === "user" ? (
                                                <FaUsers />
                                            ) : (
                                                <FaCalendarCheck />
                                            )}
                                        </span>

                                        <span className="topbar-result-text">
                                            <strong>{result.title}</strong>

                                            <small>
                                                {result.type}
                                                {result.subtitle
                                                    ? ` · ${result.subtitle}`
                                                    : ""}
                                            </small>
                                        </span>
                                    </button>
                                ))
                            )}

                        </div>
                    )}

                </div>
            </div>

            {/* RIGHT SECTION */}

            <div className="topbar-right">

                {/* NOTIFICATIONS */}

                <button
                    type="button"
                    className="notification"
                    title="Notifications"
                    aria-label="Notifications"
                    onClick={() => {
                        window.alert(
                            "Notifications will be connected later."
                        );
                    }}
                >
                    <FaBell />
                </button>

                {/* ADMIN PROFILE */}

                <div className="admin-profile-wrapper">

                    <button
                        type="button"
                        className={`admin-profile ${
                            profileOpen ? "profile-open" : ""
                        }`}
                        onClick={() => {
                            setProfileOpen((open) => !open);
                            setSearchOpen(false);
                        }}
                        aria-expanded={profileOpen}
                        aria-label="Open admin profile menu"
                    >
                        {adminPhoto ? (
                            <img
                                key={adminPhoto}
                                src={adminPhoto}
                                alt="Admin profile"
                                onError={() => {
                                    console.error(
                                        "Could not display admin profile image."
                                    );

                                    setPhotoError(
                                        "The saved photo could not be displayed."
                                    );
                                }}
                            />
                        ) : (
                            <span className="admin-avatar-fallback">
                                {displayName.charAt(0).toUpperCase()}
                            </span>
                        )}

                        <span className="profile-info">
                            <strong>{displayName}</strong>
                            <small>Administrator</small>
                        </span>

                        <FaChevronDown className="profile-chevron" />
                    </button>

                    {/* PROFILE DROPDOWN */}

                    {profileOpen && (
                        <div className="profile-dropdown">

                            <div className="profile-dropdown-heading">
                                <strong>{displayName}</strong>

                                <span>
                                    {adminEmail || "Administrator account"}
                                </span>
                            </div>

                            <button
                                type="button"
                                className="profile-photo-upload"
                                onClick={() => {
                                    setPhotoError("");
                                    photoInputRef.current?.click();
                                }}
                            >
                                <FaCamera />
                                <span>Change Profile Photo</span>
                            </button>

                            <input
                                ref={photoInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                hidden
                                onChange={handlePhotoChange}
                            />

                            {photoError && (
                                <p
                                    role="alert"
                                    className="profile-photo-error"
                                >
                                    {photoError}
                                </p>
                            )}

                            {adminPhoto && (
                                <button
                                    type="button"
                                    onClick={handleRemovePhoto}
                                >
                                    <FaTimes />
                                    <span>Remove Profile Photo</span>
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={() => {
                                    setProfileOpen(false);
                                    navigate("/admin/settings");
                                }}
                            >
                                <FaUser />
                                <span>My Profile</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setProfileOpen(false);
                                    navigate("/admin/settings");
                                }}
                            >
                                <FaCog />
                                <span>Settings</span>
                            </button>

                            <button
                                type="button"
                                className="profile-logout"
                                onClick={handleLogout}
                            >
                                <FaSignOutAlt />
                                <span>Logout</span>
                            </button>

                        </div>
                    )}

                </div>

            </div>

        </header>
    );
}

export default AdminTopbar;
