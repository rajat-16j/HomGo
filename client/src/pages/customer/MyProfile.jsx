import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./MyProfile.css";

const API = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

const blankAddress = {
  label: "Home",
  recipientName: "",
  phone: "",
  houseNumber: "",
  street: "",
  landmark: "",
  city: "",
  state: "",
  pinCode: "",
  isDefault: false,
};

const faqs = [
  [
    "How do I update my profile?",
    "Edit your details in Personal Information and select Save Changes.",
  ],
  [
    "How do I change my profile photo?",
    "Select Change Photo and upload a JPG, PNG, or WebP image up to 2 MB, then save your profile.",
  ],
  [
    "How do I save an address?",
    "Open Address Book, add or edit an address, and optionally set it as your default address.",
  ],
  [
    "How can I change my password?",
    "Open Security & Password, enter your current password, then enter and confirm a new password of at least 8 characters.",
  ],
  [
    "Why are my changes not showing?",
    "Refresh the page and check your connection. If the problem continues, contact HomGo support.",
  ],
  [
    "How do I get account help?",
    "Use the Contact Support button on this page or visit Help & Support from your account menu.",
  ],
];

const stored = (key) =>
  localStorage.getItem(key) || sessionStorage.getItem(key) || "";

const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "HG";

const getHeaders = () => ({
  Authorization: `Bearer ${stored("customerToken")}`,
  "Content-Type": "application/json",
});

async function api(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      ...getHeaders(),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message ||
        data.error ||
        "Something went wrong. Please try again."
    );
  }

  return data;
}

const userFrom = (data) =>
  data?.user ||
  data?.customer ||
  data?.data?.user ||
  data?.data ||
  data ||
  {};

function syncNavbarPhoto(photo) {
  const storage = localStorage.getItem("customerLoggedIn")
    ? localStorage
    : sessionStorage;

  if (photo) {
    storage.setItem("customerProfilePhoto", photo);
  } else {
    storage.removeItem("customerProfilePhoto");
  }

  window.dispatchEvent(
    new CustomEvent("customerProfilePhotoUpdated", {
      detail: { photo: photo || "" },
    })
  );
}

export default function MyProfile() {
  const navigate = useNavigate();
  const photoRef = useRef(null);

  const [section, setSection] = useState("personal");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [addressAction, setAddressAction] = useState("");

  const [notice, setNotice] = useState({
    type: "",
    text: "",
  });

  const [profile, setProfile] = useState({
    fullName: stored("customerName"),
    email: stored("customerEmail"),
    phone: stored("customerPhone"),
    alternatePhone: "",
    dateOfBirth: "",
    profilePhoto: stored("customerProfilePhoto"),
  });

  const [addresses, setAddresses] = useState([]);
  const [address, setAddress] = useState(blankAddress);
  const [editId, setEditId] = useState("");
  const [showAddressForm, setShowAddressForm] = useState(false);

  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [openFaq, setOpenFaq] = useState(0);

  // Account deletion states
  const [deleteOTP, setDeleteOTP] = useState("");
  const [deletionToken, setDeletionToken] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);

  // Load customer profile
  useEffect(() => {
    if (!stored("customerToken")) {
      navigate("/login", { replace: true });
      return;
    }

    let active = true;

    async function loadProfile() {
      try {
        const result = await api("/users/me");

        if (!active) return;

        const user = userFrom(result);
        const photo =
          user.profilePhoto || stored("customerProfilePhoto") || "";

        setProfile((previous) => ({
          ...previous,
          fullName:
            user.fullName ?? user.name ?? previous.fullName,
          email: user.email ?? previous.email,
          phone: user.phone ?? previous.phone,
          alternatePhone: user.alternatePhone || "",
          dateOfBirth: user.dateOfBirth
            ? String(user.dateOfBirth).slice(0, 10)
            : "",
          profilePhoto: photo,
        }));

        setAddresses(
          Array.isArray(user.addresses) ? user.addresses : []
        );

        if (photo) {
          syncNavbarPhoto(photo);
        }
      } catch (error) {
        if (active) {
          setNotice({
            type: "error",
            text: error.message,
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [navigate]);

  const notify = (type, text) => {
    setNotice({ type, text });

    if (type === "success") {
      window.setTimeout(() => {
        setNotice({ type: "", text: "" });
      }, 4000);
    }
  };

  const changeProfile = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Select and preview profile photo
  const selectPhoto = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      notify("error", "Choose a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      notify("error", "Your photo must be 2 MB or smaller.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const photo = String(reader.result || "");

      setProfile((previous) => ({
        ...previous,
        profilePhoto: photo,
      }));

      syncNavbarPhoto(photo);
    };

    reader.onerror = () => {
      notify("error", "Unable to read that image.");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  // Save personal information
  const saveProfile = async (event) => {
    event.preventDefault();

    setBusy(true);

    try {
      const result = await api("/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          fullName: profile.fullName.trim(),
          email: profile.email.trim(),
          phone: profile.phone.trim(),
          alternatePhone: profile.alternatePhone.trim(),
          dateOfBirth: profile.dateOfBirth || null,
          profilePhoto: profile.profilePhoto || "",
        }),
      });

      const user = userFrom(result);

      const name = user.fullName ?? profile.fullName;
      const email = user.email ?? profile.email;
      const phone = user.phone ?? profile.phone;

      [localStorage, sessionStorage].forEach((storage) => {
        if (storage.getItem("customerLoggedIn")) {
          storage.setItem("customerName", name);
          storage.setItem("customerEmail", email);
          storage.setItem("customerPhone", phone);
        }
      });

      const savedPhoto =
        user.profilePhoto ?? profile.profilePhoto ?? "";

      setProfile((previous) => ({
        ...previous,
        fullName: name,
        email,
        phone,
        profilePhoto: savedPhoto,
      }));

      syncNavbarPhoto(savedPhoto);

      notify(
        "success",
        result.message || "Your profile has been updated."
      );
    } catch (error) {
      notify("error", error.message);
    } finally {
      setBusy(false);
    }
  };

  // Restore saved information without reloading page
  const discardChanges = async () => {
    if (refreshing || busy) return;

    setRefreshing(true);

    try {
      const result = await api("/users/me");
      const user = userFrom(result);
      const savedPhoto = user.profilePhoto || "";

      setProfile({
        fullName: user.fullName ?? user.name ?? stored("customerName"),
        email: user.email ?? stored("customerEmail"),
        phone: user.phone ?? stored("customerPhone"),
        alternatePhone: user.alternatePhone || "",
        dateOfBirth: user.dateOfBirth
          ? String(user.dateOfBirth).slice(0, 10)
          : "",
        profilePhoto: savedPhoto,
      });

      syncNavbarPhoto(savedPhoto);

      if (photoRef.current) {
        photoRef.current.value = "";
      }

      notify("success", "Your unsaved changes have been discarded.");
    } catch (error) {
      notify("error", error.message);
    } finally {
      setRefreshing(false);
    }
  };
    // Address book handlers
  const openNewAddress = () => {
    setEditId("");

    setAddress({
      ...blankAddress,
      recipientName: profile.fullName,
      phone: profile.phone,
      isDefault: addresses.length === 0,
    });

    setShowAddressForm(true);
  };

  const openEditAddress = (item) => {
    setEditId(String(item._id || item.id || ""));

    setAddress({
      ...blankAddress,
      ...item,
    });

    setShowAddressForm(true);
  };

  const changeAddress = (event) => {
    const { name, value, type, checked } = event.target;

    setAddress((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const persistAddresses = async (nextAddresses) => {
    const result = await api("/users/me/addresses", {
      method: "PUT",
      body: JSON.stringify({
        addresses: nextAddresses,
      }),
    });

    const user = userFrom(result);

    setAddresses(
      Array.isArray(user.addresses)
        ? user.addresses
        : nextAddresses
    );

    return result;
  };

  const saveAddress = async (event) => {
    event.preventDefault();

    if (!/^[6-9]\d{9}$/.test(address.phone)) {
      notify(
        "error",
        "Enter a valid 10-digit Indian mobile number."
      );
      return;
    }

    if (!/^\d{6}$/.test(address.pinCode)) {
      notify("error", "Enter a valid 6-digit PIN code.");
      return;
    }

    let nextAddresses = editId
      ? addresses.map((item) =>
          String(item._id || item.id || "") === editId
            ? { ...address, _id: item._id }
            : item
        )
      : [...addresses, address];

    if (address.isDefault) {
      nextAddresses = nextAddresses.map((item, index) => ({
        ...item,
        isDefault: editId
          ? String(item._id || item.id || "") === editId
          : index === nextAddresses.length - 1,
      }));
    } else if (
      nextAddresses.length &&
      !nextAddresses.some((item) => item.isDefault)
    ) {
      nextAddresses[0] = {
        ...nextAddresses[0],
        isDefault: true,
      };
    }

    setBusy(true);

    try {
      const result = await persistAddresses(nextAddresses);

      setShowAddressForm(false);

      notify(
        "success",
        result.message || "Address book saved."
      );
    } catch (error) {
      notify("error", error.message);
    } finally {
      setBusy(false);
    }
  };

  const deleteAddress = async (item) => {
    if (!window.confirm("Delete this saved address?")) return;

    const id = String(item._id || item.id || "");

    let nextAddresses = addresses.filter(
      (savedAddress) =>
        String(savedAddress._id || savedAddress.id || "") !== id
    );

    if (
      nextAddresses.length &&
      !nextAddresses.some((savedAddress) => savedAddress.isDefault)
    ) {
      nextAddresses[0] = {
        ...nextAddresses[0],
        isDefault: true,
      };
    }

    setAddressAction(`delete-${id}`);

    try {
      await persistAddresses(nextAddresses);
      notify("success", "Address deleted.");
    } catch (error) {
      notify("error", error.message);
    } finally {
      setAddressAction("");
    }
  };

  const makeDefault = async (item) => {
    const id = String(item._id || item.id || "");

    const nextAddresses = addresses.map((savedAddress) => ({
      ...savedAddress,
      isDefault:
        String(savedAddress._id || savedAddress.id || "") === id,
    }));

    setAddressAction(`default-${id}`);

    try {
      await persistAddresses(nextAddresses);
      notify("success", "Default address updated.");
    } catch (error) {
      notify("error", error.message);
    } finally {
      setAddressAction("");
    }
  };

  // Change password
  const savePassword = async (event) => {
    event.preventDefault();

    if (password.newPassword.length < 8) {
      notify(
        "error",
        "Your new password must contain at least 8 characters."
      );
      return;
    }

    if (password.newPassword !== password.confirmPassword) {
      notify(
        "error",
        "The new password and confirmation do not match."
      );
      return;
    }

    setBusy(true);

    try {
      const result = await api("/users/me/password", {
        method: "PATCH",
        body: JSON.stringify(password),
      });

      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      notify(
        "success",
        result.message || "Your password has been changed."
      );
    } catch (error) {
      notify("error", error.message);
    } finally {
      setBusy(false);
    }
  };

  // Send account deletion OTP
  const sendDeletionOTP = async () => {
    setDeleteBusy(true);

    try {
      const result = await api("/users/me/delete/send-otp", {
        method: "POST",
      });

      setOtpSent(true);
      setOtpVerified(false);
      setDeletionToken("");
      setDeleteOTP("");
      setDeleteConfirmation("");

      notify(
        "success",
        result.message || "Verification OTP sent to your registered mobile."
      );
    } catch (error) {
      notify("error", error.message);
    } finally {
      setDeleteBusy(false);
    }
  };

  // Verify account deletion OTP
  const verifyDeletionOTP = async () => {
    if (!/^\d{6}$/.test(deleteOTP)) {
      notify("error", "Enter the valid 6-digit OTP.");
      return;
    }

    setDeleteBusy(true);

    try {
      const result = await api("/users/me/delete/verify-otp", {
        method: "POST",
        body: JSON.stringify({ otp: deleteOTP }),
      });

      const token =
        result.deletionToken ||
        result.token ||
        result.data?.deletionToken;

      if (!token) {
        throw new Error(
          "Verification succeeded but the server did not return a deletion token."
        );
      }

      setDeletionToken(token);
      setOtpVerified(true);

      notify("success", "OTP verified successfully.");
    } catch (error) {
      notify("error", error.message);
    } finally {
      setDeleteBusy(false);
    }
  };

  // Permanently delete account
  const deleteAccount = async () => {
    if (!otpVerified || !deletionToken) {
      notify("error", "Verify your OTP before deleting your account.");
      return;
    }

    if (deleteConfirmation !== "DELETE MY ACCOUNT") {
      notify(
        "error",
        "Type DELETE MY ACCOUNT exactly to confirm."
      );
      return;
    }

    const confirmed = window.confirm(
      "This action is permanent. Are you sure you want to delete your HomGo account?"
    );

    if (!confirmed) return;

    setDeleteBusy(true);

    try {
      await api("/users/me", {
        method: "DELETE",
        body: JSON.stringify({
          deletionToken,
          confirmation: "DELETE MY ACCOUNT",
        }),
      });

      const keys = [
        "customerToken",
        "customerLoggedIn",
        "customerName",
        "customerEmail",
        "customerPhone",
        "customerProfilePhoto",
      ];

      [localStorage, sessionStorage].forEach((storage) => {
        keys.forEach((key) => storage.removeItem(key));
      });

      window.dispatchEvent(
        new CustomEvent("customerProfilePhotoUpdated", {
          detail: { photo: "" },
        })
      );

      navigate("/login", { replace: true });
    } catch (error) {
      notify("error", error.message);
      setDeleteBusy(false);
    }
  };
    const sections = [
    {
      id: "personal",
      icon: "♙",
      title: "Personal Information",
      sub: "Your details",
    },
    {
      id: "addresses",
      icon: "⌖",
      title: "Address Book",
      sub: `${addresses.length} saved ${
        addresses.length === 1 ? "address" : "addresses"
      }`,
    },
    {
      id: "security",
      icon: "♧",
      title: "Security & Password",
      sub: "Keep your account safe",
    },
    {
      id: "faq",
      icon: "?",
      title: "FAQ & Help",
      sub: "Quick answers",
    },
    {
      id: "account",
      icon: "⚠",
      title: "Account & Data",
      sub: "Manage your account",
    },
  ];

  return (
    <div className="homgo-profile-page">

      {/* Discard loading overlay */}
      {refreshing && (
        <div
          className="hmp-refresh-overlay"
          role="status"
          aria-live="polite"
        >
          <div className="hmp-refresh-box">
            <span className="hmp-spinner" />
            <strong>Refreshing your profile</strong>
            <p>
              Please wait while we restore your saved information...
            </p>
          </div>
        </div>
      )}

      <div className="hmp-shell">
        <button
          className="hmp-back"
          type="button"
          onClick={() => navigate(-1)}
        >
          ← <span>Back</span>
        </button>

        <header className="hmp-hero">
          <div className="hmp-hero-orb" />

          <div className="hmp-hero-copy">
            <span className="hmp-eyebrow">
              YOUR HOMGO ACCOUNT
            </span>

            <h1>My Profile</h1>

            <p>
              Manage your personal details, saved addresses, and
              account security in one place.
            </p>
          </div>

          <div className="hmp-brand-mark">
            <img
              src="/images/homgo-logo.png"
              alt="HomGo"
            />
          </div>
        </header>

        {notice.text && (
          <div
            className={`hmp-notice ${notice.type}`}
            role="status"
          >
            <span>
              {notice.type === "error" ? "!" : "✓"}
            </span>

            {notice.text}

            <button
              type="button"
              onClick={() =>
                setNotice({ type: "", text: "" })
              }
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        )}

        {loading ? (
          <div className="hmp-loading">
            <span className="hmp-spinner" />
            Loading your profile…
          </div>
        ) : (
          <div className="hmp-layout">
            <aside className="hmp-sidebar">

              {/* Profile identity and photo */}
              <section className="hmp-identity">
                <div className="hmp-avatar-wrap">
                  {profile.profilePhoto ? (
                    <img
                      className="hmp-avatar"
                      src={profile.profilePhoto}
                      alt="Profile"
                    />
                  ) : (
                    <div className="hmp-avatar hmp-initials">
                      {initials(profile.fullName)}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => photoRef.current?.click()}
                    aria-label="Change profile photo"
                    disabled={busy || refreshing}
                  >
                    ✎
                  </button>

                  <input
                    ref={photoRef}
                    hidden
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={selectPhoto}
                  />
                </div>

                <h2>{profile.fullName || "HomGo Customer"}</h2>

                <p>{profile.email || "Add your email address"}</p>

                <div className="hmp-photo-actions">
                  <button
                    className="hmp-photo-link"
                    type="button"
                    disabled={busy || refreshing}
                    onClick={() => photoRef.current?.click()}
                  >
                    Change photo
                  </button>

                  {profile.profilePhoto && (
                    <button
                      className="hmp-remove-photo"
                      type="button"
                      disabled={busy || refreshing}
                      onClick={() => {
                        const confirmed = window.confirm(
                          "Are you sure you want to remove your profile photo?"
                        );

                        if (confirmed) {
                          setProfile((previous) => ({
                            ...previous,
                            profilePhoto: "",
                          }));

                          syncNavbarPhoto("");
                        }
                      }}
                    >
                      Remove photo
                    </button>
                  )}
                </div>

                <span className="hmp-member">
                  ● HomGo Member
                </span>
              </section>

              {/* Profile section navigation */}
              <nav
                className="hmp-nav"
                aria-label="Profile sections"
              >
                {sections.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className={
                      section === item.id ? "active" : ""
                    }
                    onClick={() => {
                      setSection(item.id);
                      setNotice({ type: "", text: "" });
                    }}
                  >
                    <span className="hmp-nav-icon">
                      {item.icon}
                    </span>

                    <span className="hmp-nav-copy">
                      <strong>{item.title}</strong>
                      <small>{item.sub}</small>
                    </span>

                    <i>›</i>
                  </button>
                ))}
              </nav>

              <section className="hmp-help-card">
                <strong>Need a hand?</strong>

                <p>
                  Our support team is here to help you.
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/customer/support")}
                >
                  Contact Support ↗
                </button>
              </section>
            </aside>

            <main className="hmp-main">

              {/* PERSONAL INFORMATION */}
              {section === "personal" && (
                <section className="hmp-panel">
                  <div className="hmp-panel-head">
                    <div>
                      <span className="hmp-kicker">
                        ACCOUNT DETAILS
                      </span>

                      <h2>Personal Information</h2>

                      <p>
                        Keep your contact information up to date.
                      </p>
                    </div>

                    <span className="hmp-panel-symbol">♙</span>
                  </div>

                  <form onSubmit={saveProfile}>
                    <div className="hmp-grid">
                      <label className="hmp-field">
                        Full name <b>*</b>

                        <input
                          name="fullName"
                          value={profile.fullName}
                          onChange={changeProfile}
                          placeholder="Enter your full name"
                          autoComplete="name"
                          required
                          maxLength={100}
                        />
                      </label>

                      <label className="hmp-field">
                        Email address <b>*</b>

                        <input
                          name="email"
                          type="email"
                          value={profile.email}
                          onChange={changeProfile}
                          placeholder="you@example.com"
                          autoComplete="email"
                          required
                        />
                      </label>

                      <label className="hmp-field">
                        Mobile number <b>*</b>

                        <input
                          name="phone"
                          type="tel"
                          value={profile.phone}
                          onChange={changeProfile}
                          placeholder="10-digit mobile number"
                          autoComplete="tel"
                          pattern="[6-9][0-9]{9}"
                          required
                        />
                      </label>

                      <label className="hmp-field">
                        Alternate mobile number

                        <input
                          name="alternatePhone"
                          type="tel"
                          value={profile.alternatePhone}
                          onChange={changeProfile}
                          placeholder="Optional alternate number"
                          pattern="([6-9][0-9]{9})?"
                        />
                      </label>

                      <label className="hmp-field">
                        Date of birth

                        <input
                          name="dateOfBirth"
                          type="date"
                          value={profile.dateOfBirth}
                          onChange={changeProfile}
                        />
                      </label>
                    </div>

                    <div className="hmp-info">
                      ⓘ

                      <p>
                        We use these details to keep you updated
                        about bookings, inspections, and service
                        requests.
                      </p>
                    </div>

                    <div className="hmp-actions">
                      <button
                        type="button"
                        className="hmp-btn hmp-btn-light"
                        onClick={discardChanges}
                        disabled={busy || refreshing}
                      >
                        {refreshing ? (
                          <>
                            <span className="hmp-btn-spinner" />
                            Discarding...
                          </>
                        ) : (
                          "Discard"
                        )}
                      </button>

                      <button
                        className="hmp-btn hmp-btn-primary hmp-save-btn"
                        type="submit"
                        disabled={busy || refreshing}
                      >
                        {busy ? (
                          <>
                            <span className="hmp-btn-spinner" />
                            Saving Changes...
                          </>
                        ) : (
                          "Save Changes →"
                        )}
                      </button>
                    </div>
                  </form>
                </section>
              )}
                            {/* ADDRESS BOOK */}
              {section === "addresses" && (
                <section className="hmp-panel">
                  <div className="hmp-panel-head">
                    <div>
                      <span className="hmp-kicker">
                        SERVICE LOCATIONS
                      </span>

                      <h2>Address Book</h2>

                      <p>
                        Save addresses to make your next booking
                        quicker.
                      </p>
                    </div>

                    <button
                      className="hmp-btn hmp-btn-primary"
                      type="button"
                      onClick={openNewAddress}
                    >
                      ＋ Add Address
                    </button>
                  </div>

                  {addresses.length === 0 ? (
                    <div className="hmp-empty">
                      <div>⌖</div>

                      <h3>No saved addresses yet</h3>

                      <p>
                        Add your home or work address for faster
                        HomGo bookings.
                      </p>

                      <button
                        className="hmp-btn hmp-btn-primary"
                        type="button"
                        onClick={openNewAddress}
                      >
                        Add your first address
                      </button>
                    </div>
                  ) : (
                    <div className="hmp-address-grid">
                      {addresses.map((item, index) => (
                        <article
                          className="hmp-address-card"
                          key={item._id || item.id || index}
                        >
                          <div className="hmp-address-top">
                            <span
                              className={`hmp-label ${String(
                                item.label
                              ).toLowerCase()}`}
                            >
                              {item.label || "Address"}
                            </span>

                            {item.isDefault && (
                              <span className="hmp-default">
                                ✓ Default
                              </span>
                            )}
                          </div>

                          <h3>
                            {item.recipientName || profile.fullName}
                          </h3>

                          <p>
                            {[
                              item.houseNumber,
                              item.street,
                              item.landmark,
                              item.city,
                              item.state,
                              item.pinCode,
                            ]
                              .filter(Boolean)
                              .join(", ")}
                          </p>

                          <div className="hmp-phone">
                            ☎ {item.phone || profile.phone}
                          </div>

                          <div className="hmp-address-actions">
                            {!item.isDefault && (
                              <button
                                type="button"
                                disabled={!!addressAction || busy}
                                onClick={() => makeDefault(item)}
                              >
                                {addressAction === `default-${item._id || item.id}` ? (
                                  <span className="hmp-small-spinner" />
                                ) : (
                                  "Set as default"
                                )}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => openEditAddress(item)}
                              disabled={!!addressAction || busy}
                            >
                              Edit
                            </button>

                            <button
                              className="delete"
                              type="button"
                              disabled={!!addressAction || busy}
                              onClick={() => deleteAddress(item)}
                            >
                              {addressAction === `delete-${item._id || item.id}` ? (
                                <span className="hmp-small-spinner" />
                              ) : (
                                "Delete"
                              )}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}

                  {/* ADD / EDIT ADDRESS MODAL */}
                  {showAddressForm && (
                    <div
                      className="hmp-modal-backdrop"
                      onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                          setShowAddressForm(false);
                        }
                      }}
                    >
                      <section
                        className="hmp-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="hmp-address-title"
                      >
                        <div className="hmp-modal-head">
                          <div>
                            <span className="hmp-kicker">
                              SAVED LOCATION
                            </span>

                            <h2 id="hmp-address-title">
                              {editId
                                ? "Edit address"
                                : "Add new address"}
                            </h2>
                          </div>

                          <button
                            type="button"
                            onClick={() => setShowAddressForm(false)}
                            aria-label="Close"
                          >
                            ×
                          </button>
                        </div>

                        <form onSubmit={saveAddress}>
                          <div className="hmp-grid">
                            <label className="hmp-field">
                              Address label <b>*</b>

                              <select
                                name="label"
                                value={address.label}
                                onChange={changeAddress}
                              >
                                <option>Home</option>
                                <option>Work</option>
                                <option>Other</option>
                              </select>
                            </label>

                            <label className="hmp-field">
                              Recipient name <b>*</b>

                              <input
                                name="recipientName"
                                value={address.recipientName}
                                onChange={changeAddress}
                                required
                              />
                            </label>

                            <label className="hmp-field">
                              Mobile number <b>*</b>

                              <input
                                name="phone"
                                type="tel"
                                value={address.phone}
                                onChange={changeAddress}
                                required
                                pattern="[6-9][0-9]{9}"
                              />
                            </label>

                            <label className="hmp-field">
                              House / Flat number <b>*</b>

                              <input
                                name="houseNumber"
                                value={address.houseNumber}
                                onChange={changeAddress}
                                required
                              />
                            </label>

                            <label className="hmp-field">
                              Street / Area <b>*</b>

                              <input
                                name="street"
                                value={address.street}
                                onChange={changeAddress}
                                required
                              />
                            </label>

                            <label className="hmp-field">
                              Landmark

                              <input
                                name="landmark"
                                value={address.landmark}
                                onChange={changeAddress}
                              />
                            </label>

                            <label className="hmp-field">
                              City <b>*</b>

                              <input
                                name="city"
                                value={address.city}
                                onChange={changeAddress}
                                required
                              />
                            </label>

                            <label className="hmp-field">
                              State <b>*</b>

                              <input
                                name="state"
                                value={address.state}
                                onChange={changeAddress}
                                required
                              />
                            </label>

                            <label className="hmp-field">
                              PIN code <b>*</b>

                              <input
                                name="pinCode"
                                value={address.pinCode}
                                onChange={changeAddress}
                                required
                                inputMode="numeric"
                                pattern="[0-9]{6}"
                                maxLength={6}
                              />
                            </label>
                          </div>

                          <label className="hmp-check">
                            <input
                              type="checkbox"
                              name="isDefault"
                              checked={Boolean(address.isDefault)}
                              onChange={changeAddress}
                            />

                            Set as my default address
                          </label>

                          <div className="hmp-actions">
                            <button
                              type="button"
                              className="hmp-btn hmp-btn-light"
                              onClick={() => setShowAddressForm(false)}
                            >
                              Cancel
                            </button>

                            <button
                              className="hmp-btn hmp-btn-primary"
                              disabled={busy}
                            >
                              {busy ? (
                                <>
                                  <span className="hmp-btn-spinner" />
                                  Saving Address...
                                </>
                              ) : (
                                "Save Address →"
                              )}
                            </button>
                          </div>
                        </form>
                      </section>
                    </div>
                  )}
                </section>
              )}

              {/* SECURITY AND PASSWORD */}
              {section === "security" && (
                <section className="hmp-panel">
                  <div className="hmp-panel-head">
                    <div>
                      <span className="hmp-kicker">
                        ACCOUNT PROTECTION
                      </span>

                      <h2>Security & Password</h2>

                      <p>
                        Use a strong password to help protect your
                        account.
                      </p>
                    </div>

                    <span className="hmp-panel-symbol">♧</span>
                  </div>

                  <div className="hmp-security-note">
                    <span>⌑</span>

                    <div>
                      <strong>Your account security matters</strong>

                      <p>
                        Never share your password or one-time
                        verification codes with anyone.
                      </p>
                    </div>
                  </div>

                  <form onSubmit={savePassword}>
                    <div className="hmp-password-fields">
                      <label className="hmp-field">
                        Current password <b>*</b>

                        <input
                          type="password"
                          autoComplete="current-password"
                          value={password.currentPassword}
                          onChange={(event) =>
                            setPassword((previous) => ({
                              ...previous,
                              currentPassword: event.target.value,
                            }))
                          }
                          required
                        />
                      </label>

                      <label className="hmp-field">
                        New password <b>*</b>

                        <input
                          type="password"
                          autoComplete="new-password"
                          minLength={8}
                          value={password.newPassword}
                          onChange={(event) =>
                            setPassword((previous) => ({
                              ...previous,
                              newPassword: event.target.value,
                            }))
                          }
                          required
                        />

                        <small>Use at least 8 characters.</small>
                      </label>

                      <label className="hmp-field">
                        Confirm new password <b>*</b>

                        <input
                          type="password"
                          autoComplete="new-password"
                          minLength={8}
                          value={password.confirmPassword}
                          onChange={(event) =>
                            setPassword((previous) => ({
                              ...previous,
                              confirmPassword: event.target.value,
                            }))
                          }
                          required
                        />
                      </label>
                    </div>

                    <div className="hmp-actions">
                      <button
                        className="hmp-btn hmp-btn-primary"
                        disabled={busy}
                      >
                        {busy ? (
                          <>
                            <span className="hmp-btn-spinner" />
                            Updating Password...
                          </>
                        ) : (
                          "Update Password →"
                        )}
                      </button>
                    </div>
                  </form>

                  <div className="hmp-tips">
                    <h3>Security tips</h3>

                    <ul>
                      <li>
                        Use a unique password that you don't use on
                        other websites.
                      </li>
                      <li>
                        Avoid sharing your login details with anyone.
                      </li>
                      <li>
                        Sign out if you use a shared or public device.
                      </li>
                    </ul>
                  </div>
                </section>
              )}

              {/* FAQ AND HELP */}
              {section === "faq" && (
                <section className="hmp-panel">
                  <div className="hmp-panel-head">
                    <div>
                      <span className="hmp-kicker">HELP CENTRE</span>

                      <h2>Frequently Asked Questions</h2>

                      <p>
                        Quick answers to common profile and account
                        questions.
                      </p>
                    </div>

                    <span className="hmp-panel-symbol">?</span>
                  </div>

                  <div className="hmp-faq-list">
                    {faqs.map(([question, answer], index) => (
                      <article
                        className={`hmp-faq ${
                          openFaq === index ? "open" : ""
                        }`}
                        key={question}
                      >
                        <button
                          type="button"
                          aria-expanded={openFaq === index}
                          onClick={() =>
                            setOpenFaq(
                              openFaq === index ? -1 : index
                            )
                          }
                        >
                          {question}

                          <i>
                            {openFaq === index ? "−" : "+"}
                          </i>
                        </button>

                        {openFaq === index && <p>{answer}</p>}
                      </article>
                    ))}
                  </div>

                  <div className="hmp-faq-support">
                    <div>
                      <strong>Still need help?</strong>

                      <p>
                        Reach out to the HomGo support team for
                        personal assistance.
                      </p>
                    </div>

                    <button
                      className="hmp-btn hmp-btn-primary"
                      type="button"
                      onClick={() => navigate("/customer/support")}
                    >
                      Get Support →
                    </button>
                  </div>
                </section>
              )}

              {/* ACCOUNT & DATA */}
              {section === "account" && (
                <section className="hmp-panel">
                  <div className="hmp-panel-head">
                    <div>
                      <span className="hmp-kicker">
                        ACCOUNT MANAGEMENT
                      </span>

                      <h2>Account & Data</h2>

                      <p>
                        Manage your HomGo account and personal data.
                      </p>
                    </div>

                    <span className="hmp-panel-symbol">⚠</span>
                  </div>

                  <div className="hmp-delete-warning">
                    <strong>Before you delete your account</strong>

                    <p>
                      Account deletion is permanent. You will lose
                      access to your profile, saved addresses, and
                      account information. You will need to register
                      again to use HomGo.
                    </p>
                  </div>

                  <div className="hmp-delete-details">
                    <h3>What happens when you delete your account?</h3>

                    <ul>
                      <li>Your HomGo customer account will be deleted.</li>
                      <li>Your saved addresses and profile details will be removed.</li>
                      <li>You will be signed out of your account.</li>
                      <li>
                        Booking records may be retained where required
                        for business, legal, or accounting purposes.
                      </li>
                    </ul>
                  </div>

                  <div className="hmp-danger-zone">
                    <h3>Delete my account</h3>

                    <p>
                      To protect your account, verify your registered
                      mobile number before continuing.
                    </p>

                    {!otpSent ? (
                      <button
                        type="button"
                        className="hmp-delete-btn"
                        onClick={sendDeletionOTP}
                        disabled={deleteBusy}
                      >
                        {deleteBusy
                          ? "Sending OTP..."
                          : "Send verification OTP"}
                      </button>
                    ) : (
                      <>
                        <label className="hmp-field">
                          Enter 6-digit OTP

                          <input
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={6}
                            placeholder="Enter OTP"
                            value={deleteOTP}
                            disabled={otpVerified}
                            onChange={(event) =>
                              setDeleteOTP(
                                event.target.value.replace(/\D/g, "")
                              )
                            }
                          />
                        </label>

                        {!otpVerified ? (
                          <div className="hmp-delete-actions">
                            <button
                              type="button"
                              className="hmp-delete-btn"
                              onClick={verifyDeletionOTP}
                              disabled={deleteBusy}
                            >
                              {deleteBusy
                                ? "Verifying..."
                                : "Verify OTP"}
                            </button>

                            <button
                              type="button"
                              className="hmp-resend-btn"
                              onClick={sendDeletionOTP}
                              disabled={deleteBusy}
                            >
                              Resend OTP
                            </button>
                          </div>
                        ) : (
                          <div className="hmp-verified">
                            ✓ Mobile number verified
                          </div>
                        )}
                      </>
                    )}

                    {otpVerified && (
                      <div className="hmp-final-delete">
                        <label className="hmp-field">
                          Type DELETE MY ACCOUNT to confirm

                          <input
                            type="text"
                            value={deleteConfirmation}
                            onChange={(event) =>
                              setDeleteConfirmation(event.target.value)
                            }
                            placeholder="DELETE MY ACCOUNT"
                          />
                        </label>

                        <button
                          type="button"
                          className="hmp-delete-btn hmp-delete-final"
                          onClick={deleteAccount}
                          disabled={
                            deleteBusy ||
                            deleteConfirmation !== "DELETE MY ACCOUNT"
                          }
                        >
                          {deleteBusy
                            ? "Deleting account..."
                            : "Permanently Delete Account"}
                        </button>
                      </div>
                    )}
                  </div>
                </section>
              )}
            </main>
          </div>
        )}

        <div className="hmp-footer-note">
          ✓ Your information is used to support your HomGo experience.
        </div>
      </div>
    </div>
  );
}