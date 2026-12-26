import { useEffect, useRef, useState } from "react";
import {
  FaUser,
  FaShieldAlt,
  FaBell,
  FaPalette,
  FaHistory,
  FaTrash,
  FaCamera,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaBriefcase,
  FaBuilding,
  FaKey,
  FaEye,
  FaEyeSlash,
  FaCheckCircle,
  FaLock,
  FaDesktop,
  FaGlobe,
  FaSave
} from "react-icons/fa";

import "./Settings.css";


function Settings() {

  /* =====================================================
                        STATES
  ===================================================== */

  const [activeTab, setActiveTab] =
    useState("profile");

  const [profileImage, setProfileImage] =
    useState(() => {

      return (
        localStorage.getItem("homgo_admin_profile") || ""
      );

    });


  const [firstName, setFirstName] =
    useState("Rajat");

  const [lastName, setLastName] =
    useState("Ranjan");

  const [email, setEmail] =
    useState("admin@homgo.com");

  const [phone, setPhone] =
    useState("+91 98765 43210");

  const [role, setRole] =
    useState("Administrator");

  const [department, setDepartment] =
    useState("Operations");

  const [location, setLocation] =
    useState("Bengaluru, India");

  const [about, setAbout] =
    useState(
      "Administrator responsible for managing HomGo operations, services and customer experience."
    );


  /* PASSWORD */

  const [currentPassword, setCurrentPassword] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");


  const [showCurrentPassword, setShowCurrentPassword] =
    useState(false);

  const [showNewPassword, setShowNewPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);


  /* TWO STEP */

  const [twoStepEnabled, setTwoStepEnabled] =
    useState(true);

  const [verificationMethod, setVerificationMethod] =
    useState("email");


  /* NOTIFICATIONS */

  const [emailNotifications, setEmailNotifications] =
    useState(true);

  const [bookingAlerts, setBookingAlerts] =
    useState(true);

  const [paymentAlerts, setPaymentAlerts] =
    useState(true);

  const [reviewAlerts, setReviewAlerts] =
    useState(true);


  /* PREFERENCES */

  const [language, setLanguage] =
    useState("English");

  const [timezone, setTimezone] =
    useState("Asia/Kolkata");

  const [theme, setTheme] =
    useState("Light");


  const fileInputRef =
    useRef(null);


  /* =====================================================
                    PROFILE PHOTO SYNC
  ===================================================== */

  useEffect(() => {

    const updatePhoto = () => {

      const image =
        localStorage.getItem(
          "homgo_admin_profile"
        ) || "";

      setProfileImage(image);

    };


    window.addEventListener(
      "homgo-profile-updated",
      updatePhoto
    );


    return () => {

      window.removeEventListener(
        "homgo-profile-updated",
        updatePhoto
      );

    };

  }, []);


  /* =====================================================
                    CHANGE PHOTO
  ===================================================== */

  const handleChangePhoto = (event) => {

    const file =
      event.target.files?.[0];

    if (!file) return;


    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];


    if (!allowedTypes.includes(file.type)) {

      alert(
        "Please select a JPG, PNG or WEBP image."
      );

      event.target.value = "";

      return;

    }


    if (file.size > 5 * 1024 * 1024) {

      alert(
        "Image size must be less than 5MB."
      );

      event.target.value = "";

      return;

    }


    const reader = new FileReader();


    reader.onload = () => {

      const imageData =
        reader.result;


      setProfileImage(imageData);


      localStorage.setItem(
        "homgo_admin_profile",
        imageData
      );


      window.dispatchEvent(
        new Event(
          "homgo-profile-updated"
        )
      );

    };


    reader.readAsDataURL(file);

  };


  /* =====================================================
                    REMOVE PHOTO
  ===================================================== */

  const removePhoto = () => {

    setProfileImage("");


    localStorage.removeItem(
      "homgo_admin_profile"
    );


    window.dispatchEvent(
      new Event(
        "homgo-profile-updated"
      )
    );


    if (fileInputRef.current) {

      fileInputRef.current.value = "";

    }

  };


  /* =====================================================
                    SAVE SETTINGS
  ===================================================== */

  const handleSave = () => {

    localStorage.setItem(
      "homgo_admin_first_name",
      firstName
    );

    localStorage.setItem(
      "homgo_admin_last_name",
      lastName
    );

    localStorage.setItem(
      "homgo_admin_email",
      email
    );

    localStorage.setItem(
      "homgo_admin_phone",
      phone
    );


    alert(
      "Settings saved successfully."
    );

  };


  /* =====================================================
                    UPDATE PASSWORD
  ===================================================== */

  const updatePassword = () => {

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {

      alert(
        "Please fill all password fields."
      );

      return;

    }


    if (newPassword !== confirmPassword) {

      alert(
        "New password and confirmation password do not match."
      );

      return;

    }


    if (newPassword.length < 8) {

      alert(
        "Password must contain at least 8 characters."
      );

      return;

    }


    alert(
      "Password updated successfully."
    );


    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

  };


  /* =====================================================
                    PROFILE TAB
  ===================================================== */

  const renderProfile = () => (

    <div className="settings-panel">


      <div className="settings-panel-header">

        <div>

          <h2>
            Profile Information
          </h2>

          <p>
            Update your personal and professional information.
          </p>

        </div>


        <div className="panel-header-icon">

          <FaUser />

        </div>

      </div>


      <div className="profile-content">


        {/* ================= PHOTO ================= */}

        <div className="profile-photo-section">


          <div className="large-profile-photo">

            {profileImage ? (

              <img
                src={profileImage}
                alt="Rajat Ranjan"
              />

            ) : (

              <FaUser />

            )}


            <label
              className="photo-camera-btn"
              htmlFor="profile-photo-input"
            >

              <FaCamera />

            </label>


          </div>


          <h3>
            {firstName} {lastName}
          </h3>

          <p>
            {role}
          </p>


          <input
            ref={fileInputRef}
            id="profile-photo-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleChangePhoto}
            hidden
          />


          <div className="photo-actions">

            <label
              htmlFor="profile-photo-input"
              className="change-photo-btn"
            >

              <FaCamera />

              Change Photo

            </label>


            {profileImage && (

              <button
                type="button"
                className="remove-photo-btn"
                onClick={removePhoto}
              >

                Remove

              </button>

            )}

          </div>


          <small>
            JPG, PNG or WEBP
            <br />
            Maximum file size: 5MB
          </small>


        </div>


        {/* ================= FORM ================= */}

        <div className="profile-form">


          <div className="form-grid">


            <div className="form-field">

              <label>
                First Name
              </label>

              <div className="input-with-icon">

                <FaUser />

                <input
                  value={firstName}
                  onChange={(e) =>
                    setFirstName(e.target.value)
                  }
                />

              </div>

            </div>


            <div className="form-field">

              <label>
                Last Name
              </label>

              <div className="input-with-icon">

                <FaUser />

                <input
                  value={lastName}
                  onChange={(e) =>
                    setLastName(e.target.value)
                  }
                />

              </div>

            </div>


            <div className="form-field">

              <label>
                Email Address
              </label>

              <div className="input-with-icon">

                <FaEnvelope />

                <input
                  type="email"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                />

              </div>

            </div>


            <div className="form-field">

              <label>
                Phone Number
              </label>

              <div className="input-with-icon">

                <FaPhone />

                <input
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value)
                  }
                />

              </div>

            </div>


            <div className="form-field">

              <label>
                Role
              </label>

              <div className="input-with-icon">

                <FaShieldAlt />

                <input
                  value={role}
                  onChange={(e) =>
                    setRole(e.target.value)
                  }
                />

              </div>

            </div>


            <div className="form-field">

              <label>
                Department
              </label>

              <div className="input-with-icon">

                <FaBuilding />

                <input
                  value={department}
                  onChange={(e) =>
                    setDepartment(e.target.value)
                  }
                />

              </div>

            </div>


            <div className="form-field full-width">

              <label>
                Location
              </label>

              <div className="input-with-icon">

                <FaMapMarkerAlt />

                <input
                  value={location}
                  onChange={(e) =>
                    setLocation(e.target.value)
                  }
                />

              </div>

            </div>


            <div className="form-field full-width">

              <label>
                About
              </label>

              <textarea
                value={about}
                onChange={(e) =>
                  setAbout(e.target.value)
                }
              />

            </div>


          </div>


          <div className="account-information">

            <div className="account-title">

              <FaGlobe />

              Account Information

            </div>


            <div className="account-grid">

              <div>

                <span>
                  Account ID
                </span>

                <strong>
                  HOMGO-ADM-001
                </strong>

              </div>


              <div>

                <span>
                  Member Since
                </span>

                <strong>
                  January 2026
                </strong>

              </div>


              <div>

                <span>
                  Account Status
                </span>

                <strong className="verified">

                  <FaCheckCircle />

                  Verified

                </strong>

              </div>

            </div>

          </div>


        </div>

      </div>

    </div>

  );


  /* =====================================================
                    SECURITY TAB
  ===================================================== */

  const renderSecurity = () => (

    <div className="settings-panel">


      <div className="settings-panel-header">

        <div>

          <h2>
            Security
          </h2>

          <p>
            Manage your password and account security.
          </p>

        </div>


        <div className="panel-header-icon">

          <FaShieldAlt />

        </div>

      </div>


      {/* PASSWORD */}

      <div className="security-section">

        <div className="section-heading">

          <FaKey />

          <div>

            <h3>
              Change Password
            </h3>

            <p>
              Use a strong password that you do not use elsewhere.
            </p>

          </div>

        </div>


        <div className="password-grid">


          <div className="form-field">

            <label>
              Current Password
            </label>

            <div className="password-input">

              <input
                type={
                  showCurrentPassword
                    ? "text"
                    : "password"
                }
                value={currentPassword}
                onChange={(e) =>
                  setCurrentPassword(
                    e.target.value
                  )
                }
              />

              <button
                type="button"
                onClick={() =>
                  setShowCurrentPassword(
                    !showCurrentPassword
                  )
                }
              >

                {showCurrentPassword
                  ? <FaEyeSlash />
                  : <FaEye />
                }

              </button>

            </div>

          </div>


          <div className="form-field">

            <label>
              New Password
            </label>

            <div className="password-input">

              <input
                type={
                  showNewPassword
                    ? "text"
                    : "password"
                }
                value={newPassword}
                onChange={(e) =>
                  setNewPassword(
                    e.target.value
                  )
                }
              />

              <button
                type="button"
                onClick={() =>
                  setShowNewPassword(
                    !showNewPassword
                  )
                }
              >

                {showNewPassword
                  ? <FaEyeSlash />
                  : <FaEye />
                }

              </button>

            </div>

          </div>


          <div className="form-field">

            <label>
              Confirm Password
            </label>

            <div className="password-input">

              <input
                type={
                  showConfirmPassword
                    ? "text"
                    : "password"
                }
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(
                    e.target.value
                  )
                }
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(
                    !showConfirmPassword
                  )
                }
              >

                {showConfirmPassword
                  ? <FaEyeSlash />
                  : <FaEye />
                }

              </button>

            </div>

          </div>


        </div>


        <button
          className="secondary-action-btn"
          onClick={updatePassword}
        >

          <FaLock />

          Update Password

        </button>

      </div>


      {/* TWO STEP */}

      <div className="security-section">


        <div className="two-step-header">

          <div>

            <div className="section-heading">

              <FaShieldAlt />

              <div>

                <h3>
                  Two-Step Verification
                </h3>

                <p>
                  Add an additional layer of security using OTP.
                </p>

              </div>

            </div>

          </div>


          <label className="toggle">

            <input
              type="checkbox"
              checked={twoStepEnabled}
              onChange={(e) =>
                setTwoStepEnabled(
                  e.target.checked
                )
              }
            />

            <span className="toggle-slider" />

          </label>

        </div>


        {twoStepEnabled && (

          <div className="verification-content">


            <div className="verification-status">

              <FaCheckCircle />

              Two-step verification is active

            </div>


            <p>
              Your account requires an OTP during sensitive login and security changes.
            </p>


            <label className="verification-label">
              Verification Method
            </label>


            <div className="verification-methods">


              <button

                type="button"

                className={
                  verificationMethod === "email"
                    ? "verification-method active"
                    : "verification-method"
                }

                onClick={() =>
                  setVerificationMethod("email")
                }

              >

                <FaEnvelope />

                <div>

                  <strong>
                    Email OTP
                  </strong>

                  <span>
                    {email}
                  </span>

                </div>

              </button>


              <button

                type="button"

                className={
                  verificationMethod === "phone"
                    ? "verification-method active"
                    : "verification-method"
                }

                onClick={() =>
                  setVerificationMethod("phone")
                }

              >

                <FaPhone />

                <div>

                  <strong>
                    Phone OTP
                  </strong>

                  <span>
                    {phone}
                  </span>

                </div>

              </button>


            </div>


            <button
              className="test-otp-btn"
              type="button"
              onClick={() =>
                alert(
                  `OTP will be sent via ${verificationMethod === "email" ? "email" : "phone"}.`
                )
              }
            >

              Send Test OTP

            </button>


          </div>

        )}

      </div>


      {/* LOGIN SECURITY */}

      <div className="security-info-card">

        <div className="security-info-icon">

          <FaLock />

        </div>

        <div>

          <h4>
            Login Security
          </h4>

          <p>
            Two-step verification protects your administrator account from unauthorized access.
          </p>

        </div>

        <span className="security-badge">
          Protected
        </span>

      </div>


    </div>

  );


  /* =====================================================
                    NOTIFICATIONS
  ===================================================== */

  const renderNotifications = () => (

    <div className="settings-panel">


      <div className="settings-panel-header">

        <div>

          <h2>
            Notifications
          </h2>

          <p>
            Choose which alerts you want to receive.
          </p>

        </div>


        <div className="panel-header-icon">

          <FaBell />

        </div>

      </div>


      <div className="notification-settings">


        <div className="notification-setting">

          <div className="notification-icon">

            <FaEnvelope />

          </div>

          <div>

            <h4>
              Email Notifications
            </h4>

            <p>
              Receive important account and system notifications.
            </p>

          </div>

          <label className="toggle">

            <input
              type="checkbox"
              checked={emailNotifications}
              onChange={(e) =>
                setEmailNotifications(
                  e.target.checked
                )
              }
            />

            <span className="toggle-slider" />

          </label>

        </div>


        <div className="notification-setting">

          <div className="notification-icon">

            📅

          </div>

          <div>

            <h4>
              Booking Alerts
            </h4>

            <p>
              Get notified about new and updated bookings.
            </p>

          </div>

          <label className="toggle">

            <input
              type="checkbox"
              checked={bookingAlerts}
              onChange={(e) =>
                setBookingAlerts(
                  e.target.checked
                )
              }
            />

            <span className="toggle-slider" />

          </label>

        </div>


        <div className="notification-setting">

          <div className="notification-icon">

            💳

          </div>

          <div>

            <h4>
              Payment Alerts
            </h4>

            <p>
              Receive alerts when payments are completed or failed.
            </p>

          </div>

          <label className="toggle">

            <input
              type="checkbox"
              checked={paymentAlerts}
              onChange={(e) =>
                setPaymentAlerts(
                  e.target.checked
                )
              }
            />

            <span className="toggle-slider" />

          </label>

        </div>


        <div className="notification-setting">

          <div className="notification-icon">

            ⭐

          </div>

          <div>

            <h4>
              Review Alerts
            </h4>

            <p>
              Get notified when customers submit new reviews.
            </p>

          </div>

          <label className="toggle">

            <input
              type="checkbox"
              checked={reviewAlerts}
              onChange={(e) =>
                setReviewAlerts(
                  e.target.checked
                )
              }
            />

            <span className="toggle-slider" />

          </label>

        </div>


      </div>

    </div>

  );


  /* =====================================================
                    PREFERENCES
  ===================================================== */

  const renderPreferences = () => (

    <div className="settings-panel">


      <div className="settings-panel-header">

        <div>

          <h2>
            Preferences
          </h2>

          <p>
            Customize your HomGo admin experience.
          </p>

        </div>


        <div className="panel-header-icon">

          <FaPalette />

        </div>

      </div>


      <div className="preferences-grid">


        <div className="preference-card">

          <div className="preference-icon">

            <FaGlobe />

          </div>

          <div>

            <h4>
              Language
            </h4>

            <p>
              Choose your preferred language.
            </p>

          </div>


          <select
            value={language}
            onChange={(e) =>
              setLanguage(e.target.value)
            }
          >

            <option>
              English
            </option>

            <option>
              Hindi
            </option>

          </select>

        </div>


        <div className="preference-card">

          <div className="preference-icon">

            🕐

          </div>

          <div>

            <h4>
              Timezone
            </h4>

            <p>
              Set the timezone used by the dashboard.
            </p>

          </div>


          <select
            value={timezone}
            onChange={(e) =>
              setTimezone(e.target.value)
            }
          >

            <option value="Asia/Kolkata">
              Asia/Kolkata
            </option>

            <option value="Asia/Dubai">
              Asia/Dubai
            </option>

            <option value="Europe/London">
              Europe/London
            </option>

          </select>

        </div>


        <div className="preference-card">

          <div className="preference-icon">

            <FaPalette />

          </div>

          <div>

            <h4>
              Appearance
            </h4>

            <p>
              Choose the dashboard appearance.
            </p>

          </div>


          <select
            value={theme}
            onChange={(e) =>
              setTheme(e.target.value)
            }
          >

            <option>
              Light
            </option>

            <option>
              Dark
            </option>

            <option>
              System Default
            </option>

          </select>

        </div>


      </div>

    </div>

  );


  /* =====================================================
                    SESSIONS
  ===================================================== */

  const renderSessions = () => (

    <div className="settings-panel">


      <div className="settings-panel-header">

        <div>

          <h2>
            Active Sessions
          </h2>

          <p>
            Review devices currently signed in to your account.
          </p>

        </div>


        <div className="panel-header-icon">

          <FaHistory />

        </div>

      </div>


      <div className="session-list">


        <div className="session-item">


          <div className="session-device">

            <div className="session-icon">

              <FaDesktop />

            </div>


            <div>

              <h4>
                Windows PC
              </h4>

              <p>
                Chrome · Bengaluru, India
              </p>

              <small>
                Current session
              </small>

            </div>

          </div>


          <span className="current-session">
            Current
          </span>


        </div>


        <div className="session-item">


          <div className="session-device">

            <div className="session-icon">

              📱

            </div>


            <div>

              <h4>
                Android Device
              </h4>

              <p>
                Chrome Mobile · India
              </p>

              <small>
                Last active 2 hours ago
              </small>

            </div>

          </div>


          <button className="revoke-btn">
            Revoke
          </button>


        </div>


      </div>

    </div>

  );


  /* =====================================================
                    DANGER ZONE
  ===================================================== */

  const renderDanger = () => (

    <div className="settings-panel danger-panel">


      <div className="settings-panel-header">

        <div>

          <h2>
            Danger Zone
          </h2>

          <p>
            Irreversible account actions.
          </p>

        </div>


        <div className="panel-header-icon danger-icon">

          <FaTrash />

        </div>

      </div>


      <div className="danger-card">


        <div>

          <h3>
            Delete Administrator Account
          </h3>

          <p>
            Permanently delete this administrator account and its access to the HomGo dashboard.
          </p>

        </div>


        <button
          className="delete-account-btn"
          onClick={() => {

            const confirmed =
              window.confirm(
                "Are you sure you want to delete this administrator account?"
              );

            if (confirmed) {

              alert(
                "Account deletion request submitted."
              );

            }

          }}
        >

          <FaTrash />

          Delete Account

        </button>


      </div>

    </div>

  );


  /* =====================================================
                    TAB CONTENT
  ===================================================== */

  const renderContent = () => {

    switch (activeTab) {

      case "security":
        return renderSecurity();

      case "notifications":
        return renderNotifications();

      case "preferences":
        return renderPreferences();

      case "sessions":
        return renderSessions();

      case "danger":
        return renderDanger();

      default:
        return renderProfile();

    }

  };


  /* =====================================================
                        JSX
  ===================================================== */

  return (

    <div className="settings-page">


      {/* =================================================
                            PAGE HEADER
      ================================================= */}

      <div className="settings-page-header">


        <div>

          <h1>
            Settings
          </h1>

          <p>
            Manage your account, security and application preferences.
          </p>

        </div>


        <button
          className="save-settings-btn"
          onClick={handleSave}
        >

          <FaSave />

          Save Changes

        </button>


      </div>


      {/* =================================================
                        SETTINGS LAYOUT
      ================================================= */}

      <div className="settings-layout">


        {/* =================================================
                            SIDEBAR
        ================================================= */}

        <aside className="settings-sidebar">


          <div className="sidebar-profile">


            <div className="sidebar-avatar">

              {profileImage ? (

                <img
                  src={profileImage}
                  alt="Rajat Ranjan"
                />

              ) : (

                <FaUser />

              )}

            </div>


            <div>

              <strong>
                {firstName} {lastName}
              </strong>

              <span>
                {role}
              </span>

            </div>

          </div>


          <div className="settings-navigation">


            <button
              className={
                activeTab === "profile"
                  ? "settings-nav-item active"
                  : "settings-nav-item"
              }
              onClick={() =>
                setActiveTab("profile")
              }
            >

              <span>
                <FaUser />
              </span>

              <div>

                <strong>
                  Profile
                </strong>

                <small>
                  Personal information
                </small>

              </div>

              <b>
                ›
              </b>

            </button>


            <button
              className={
                activeTab === "security"
                  ? "settings-nav-item active"
                  : "settings-nav-item"
              }
              onClick={() =>
                setActiveTab("security")
              }
            >

              <span>
                <FaShieldAlt />
              </span>

              <div>

                <strong>
                  Security
                </strong>

                <small>
                  Password & verification
                </small>

              </div>

              <b>
                ›
              </b>

            </button>


            <button
              className={
                activeTab === "notifications"
                  ? "settings-nav-item active"
                  : "settings-nav-item"
              }
              onClick={() =>
                setActiveTab("notifications")
              }
            >

              <span>
                <FaBell />
              </span>

              <div>

                <strong>
                  Notifications
                </strong>

                <small>
                  Email & browser alerts
                </small>

              </div>

              <b>
                ›
              </b>

            </button>


            <button
              className={
                activeTab === "preferences"
                  ? "settings-nav-item active"
                  : "settings-nav-item"
              }
              onClick={() =>
                setActiveTab("preferences")
              }
            >

              <span>
                <FaPalette />
              </span>

              <div>

                <strong>
                  Preferences
                </strong>

                <small>
                  Language & appearance
                </small>

              </div>

              <b>
                ›
              </b>

            </button>


            <button
              className={
                activeTab === "sessions"
                  ? "settings-nav-item active"
                  : "settings-nav-item"
              }
              onClick={() =>
                setActiveTab("sessions")
              }
            >

              <span>
                <FaHistory />
              </span>

              <div>

                <strong>
                  Sessions
                </strong>

                <small>
                  Active devices
                </small>

              </div>

              <b>
                ›
              </b>

            </button>


            <button
              className={
                activeTab === "danger"
                  ? "settings-nav-item danger active"
                  : "settings-nav-item danger"
              }
              onClick={() =>
                setActiveTab("danger")
              }
            >

              <span>
                <FaTrash />
              </span>

              <div>

                <strong>
                  Danger Zone
                </strong>

                <small>
                  Account deletion
                </small>

              </div>

              <b>
                ›
              </b>

            </button>


          </div>


        </aside>


        {/* =================================================
                            CONTENT
        ================================================= */}

        <main className="settings-main">

          {renderContent()}

        </main>


      </div>


    </div>

  );

}


export default Settings;