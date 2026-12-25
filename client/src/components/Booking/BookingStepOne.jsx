
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import BookingStepper from "./BookingStepper";
import "./BookingStepOne.css";

import API_URL from "../../config/api";

import {
  FaPaintRoller,
  FaHome,
  FaStar,
  FaCheckCircle,
  FaUser,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaMapPin,
  FaRulerCombined,
  FaCalendarAlt,
  FaClock,
  FaStickyNote,
  FaArrowRight,
} from "react-icons/fa";

const timeSlots = [
  "09:00 AM - 11:00 AM",
  "11:00 AM - 01:00 PM",
  "01:00 PM - 03:00 PM",
  "03:00 PM - 05:00 PM",
  "05:00 PM - 07:00 PM",
];

function localDateString() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function BookingStepOne({
  bookingData,
  setBookingData,
  nextStep,
}) {
  const navigate = useNavigate();
  const location = useLocation();

  // Get selected service from another page.
  const selectedServiceName =
    location.state?.selectedServiceName ||
    location.state?.service?.name ||
    (typeof location.state?.service === "string"
      ? location.state.service
      : "");

  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [serviceError, setServiceError] = useState("");
  const [errors, setErrors] = useState({});

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");

  // ==========================================
  // LOAD SERVICES
  // ==========================================

  useEffect(() => {
    let active = true;

    const fetchServices = async () => {
      try {
        const response = await fetch(`${API_URL}/services`);
        const data = await response.json();

        if (!response.ok || data.success === false) {
          throw new Error(
            data.message || "Unable to load services."
          );
        }

        if (active) {
          setServices(
            Array.isArray(data.services) ? data.services : []
          );
        }
      } catch (error) {
        if (active) {
          setServiceError(
            error.message || "Unable to load services."
          );
        }
      } finally {
        if (active) {
          setLoadingServices(false);
        }
      }
    };

    fetchServices();

    return () => {
      active = false;
    };
  }, []);

  // ==========================================
  // AUTOMATICALLY SELECT SERVICE
  // ==========================================

  useEffect(() => {
    if (!selectedServiceName || services.length === 0) {
      return;
    }

    const selected = services.find(
      (item) =>
        item.name?.trim().toLowerCase() ===
        selectedServiceName.trim().toLowerCase()
    );

    if (!selected) {
      console.warn(
        "HomGo: Selected service not found:",
        selectedServiceName,
        services.map((item) => item.name)
      );

      return;
    }

    setBookingData((current) => ({
      ...current,
      serviceId: selected._id,
      service: selected.name,
    }));
  }, [
    services,
    selectedServiceName,
    setBookingData,
  ]);

  // ==========================================
  // LOAD CUSTOMER PROFILE
  // ==========================================

  useEffect(() => {
    let active = true;

    const loadCustomerProfile = async () => {
      const token =
        localStorage.getItem("customerToken") ||
        sessionStorage.getItem("customerToken");

      // Guests can enter details manually.
      if (!token) return;

      setProfileLoading(true);
      setProfileError("");

      try {
        const response = await fetch(`${API_URL}/users/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok || data.success === false) {
          throw new Error(
            data.message || "Unable to load your saved profile."
          );
        }

        const user = data.user || data;

        const addresses = Array.isArray(user.addresses)
          ? user.addresses
          : [];

        if (!active) return;

        setSavedAddresses(addresses);

        const defaultAddress =
          addresses.find((address) => address.isDefault) ||
          addresses[0] ||
          null;

        setSelectedAddressId(defaultAddress?._id || "");

        setBookingData((current) => ({
          ...current,

          name: current.name || user.fullName || "",
          phone: current.phone || user.phone || "",
          email: current.email || user.email || "",

          alternatePhone:
            current.alternatePhone || user.alternatePhone || "",

          ...(defaultAddress
            ? {
                house:
                  current.house || defaultAddress.houseNumber || "",

                area:
                  current.area || defaultAddress.street || "",

                landmark:
                  current.landmark || defaultAddress.landmark || "",

                city:
                  current.city || defaultAddress.city || "",

                state:
                  current.state || defaultAddress.state || "",

                pincode:
                  current.pincode || defaultAddress.pinCode || "",
              }
            : {}),
        }));

      } catch (error) {
        if (active) {
          setProfileError(
            error.message || "Unable to load your profile."
          );
        }
      } finally {
        if (active) {
          setProfileLoading(false);
        }
      }
    };

    loadCustomerProfile();

    return () => {
      active = false;
    };
  }, [setBookingData]);

  // ==========================================
  // UPDATE BOOKING DATA
  // ==========================================

  const update = (name, value) => {
    setBookingData((current) => ({
      ...current,
      [name]: value,
    }));

    setErrors((current) => ({
      ...current,
      [name]: "",
    }));
  };

  // ==========================================
  // SAVED ADDRESS SELECTION
  // ==========================================

  const handleAddressChange = (event) => {
    const addressId = event.target.value;

    setSelectedAddressId(addressId);

    const address = savedAddresses.find(
      (item) => item._id === addressId
    );

    if (!address) return;

    setBookingData((current) => ({
      ...current,

      house: address.houseNumber || "",
      area: address.street || "",
      landmark: address.landmark || "",
      city: address.city || "",
      state: address.state || "",
      pincode: address.pinCode || "",

      name: address.recipientName || current.name,
      phone: address.phone || current.phone,
    }));

    setErrors((current) => ({
      ...current,
      house: "",
      area: "",
      landmark: "",
      city: "",
      state: "",
      pincode: "",
      name: "",
      phone: "",
    }));
  };

  // ==========================================
  // FORM VALIDATION
  // ==========================================

  const validate = () => {
    const nextErrors = {};

    // Service
    if (!bookingData.serviceId || !bookingData.service) {
      nextErrors.service = "Please choose a service.";
    }

    // Name
    if ((bookingData.name || "").trim().length < 3) {
      nextErrors.name =
        "Enter your full name (at least 3 characters).";
    }

    // Phone
    if (!/^[6-9]\d{9}$/.test(bookingData.phone || "")) {
      nextErrors.phone =
        "Enter a valid 10-digit Indian mobile number.";
    }

    // Email - REQUIRED
    const email = (bookingData.email || "").trim();

    if (!email) {
      nextErrors.email = "Email address is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      nextErrors.email = "Enter a valid email address.";
    }

    // Alternate phone
    if (
      bookingData.alternatePhone &&
      !/^[6-9]\d{9}$/.test(bookingData.alternatePhone)
    ) {
      nextErrors.alternatePhone =
        "Enter a valid 10-digit alternate mobile number.";
    }

    // House
    if (!(bookingData.house || "").trim()) {
      nextErrors.house = "House / flat number is required.";
    }

    // Locality
    if (!(bookingData.area || "").trim()) {
      nextErrors.area = "Area / locality is required.";
    }

    // Pincode
    if (!/^\d{6}$/.test(bookingData.pincode || "")) {
      nextErrors.pincode = "Enter a valid 6-digit pincode.";
    }

    // City
    if (!(bookingData.city || "").trim()) {
      nextErrors.city = "Enter your city.";
    }

    // State
    if (!(bookingData.state || "").trim()) {
      nextErrors.state = "Enter your state.";
    }

    // Date
    if (
      !bookingData.date ||
      bookingData.date < localDateString()
    ) {
      nextErrors.date = "Choose today or a future date.";
    }

    // Time
    if (!bookingData.time) {
      nextErrors.time = "Choose a preferred time slot.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const firstKey = Object.keys(nextErrors)[0];

      document
        .getElementById(`booking-${firstKey}`)
        ?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

      return false;
    }

    return true;
  };

  const handleContinue = () => {
    if (validate()) {
      nextStep();
    }
  };

  // ==========================================
  // JSX
  // ==========================================

  return (
    <main className="stepOne">
      <div className="bookingContainer">

        {/* BACK TO HOME */}

        <button
          type="button"
          className="backHomeBtn"
          onClick={() => navigate("/")}
        >
          <span aria-hidden="true">←</span>
          Back to Home
        </button>

        <BookingStepper step={1} />

        {/* INTRODUCTION */}

        <header className="bookingIntro">
          <span className="bookingEyebrow">
            HOMGO · FREE INSPECTION
          </span>

          <h1>Book your free inspection</h1>

          <p>
            Choose your service, confirm your details, and select
            a convenient visit time in one simple form.
          </p>

          <div className="bookingTrustStrip">
            <div>
              <FaCheckCircle />
              <span>Free inspection request</span>
            </div>

            <div>
              <FaCheckCircle />
              <span>No payment to submit</span>
            </div>

            <div>
              <FaCheckCircle />
              <span>Review details before confirming</span>
            </div>
          </div>
        </header>

        {/* 1. CHOOSE SERVICE */}

        <section
          className="bookingSection"
          id="booking-service"
        >
          <div className="sectionHeading">
            <span>01</span>

            <div>
              <h2>Choose a service</h2>
              <p>
                What would you like our expert to help with?
              </p>
            </div>
          </div>

          {loadingServices && (
            <p className="bookingHint">
              Loading available services...
            </p>
          )}

          {serviceError && (
            <p className="bookingError">{serviceError}</p>
          )}

          {!loadingServices &&
            !serviceError &&
            services.length === 0 && (
              <p className="bookingHint">
                No services are currently available.
                Please try again later.
              </p>
            )}

          <div
            className="fieldGroup serviceSelectGroup"
            id="booking-service-select"
          >
            <label htmlFor="booking-service-select-input">
              Service <em>*</em>
            </label>

            <select
              className="plainInput bookingSelect"
              id="booking-service-select-input"
              value={bookingData.serviceId || ""}
              disabled={
                loadingServices ||
                !!serviceError ||
                services.length === 0
              }
              onChange={(event) => {
                const selected = services.find(
                  (item) => item._id === event.target.value
                );

                update("serviceId", selected?._id || "");
                update("service", selected?.name || "");
              }}
            >
              <option value="">
                {loadingServices
                  ? "Loading services..."
                  : "Select a service"}
              </option>

              {services.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>

            <p className="bookingHint">
              Choose the service you would like us to inspect.
              You can review it before submitting.
            </p>
          </div>

          {errors.service && (
            <p className="bookingError">{errors.service}</p>
          )}
        </section>

        {/* 2. PROPERTY AREA */}

        <section className="bookingSection">
          <div className="sectionHeading">
            <span>02</span>

            <div>
              <h2>Property area</h2>
              <p>
                Tell us approximately how much space needs service.
              </p>
            </div>
          </div>

          <div
            className="fieldGroup"
            id="booking-propertyArea"
          >
            <label htmlFor="propertyArea">
              Approximate area (sq. ft.) <span>(optional)</span>
            </label>

            <div className="inputWithIcon">
              <FaRulerCombined />

              <input
                id="propertyArea"
                name="propertyArea"
                type="number"
                min="1"
                step="1"
                placeholder="e.g. 1200"
                value={bookingData.propertyArea || ""}
                onChange={(event) =>
                  update("propertyArea", event.target.value)
                }
              />
            </div>

            {errors.propertyArea && (
              <small className="bookingError">
                {errors.propertyArea}
              </small>
            )}
          </div>
        </section>

        {/* 3. CONTACT DETAILS */}

        <section className="bookingSection">
          <div className="sectionHeading">
            <span>03</span>

            <div>
              <h2>Your contact details</h2>
              <p>
                Your saved profile details are filled in automatically.
              </p>
            </div>
          </div>

          {profileLoading && (
            <p className="bookingHint">
              Loading your saved profile...
            </p>
          )}

          {profileError && (
            <p className="bookingHint">
              {profileError} You can still enter your details manually.
            </p>
          )}

          <div className="formGrid">

            {/* NAME */}

            <div
              className="fieldGroup"
              id="booking-name"
            >
              <label htmlFor="booking-name-input">
                Full name <em>*</em>
              </label>

              <div className="inputWithIcon">
                <FaUser />

                <input
                  id="booking-name-input"
                  autoComplete="name"
                  name="name"
                  placeholder="Enter your full name"
                  value={bookingData.name || ""}
                  onChange={(event) =>
                    update("name", event.target.value)
                  }
                />
              </div>

              {errors.name && (
                <small className="bookingError">
                  {errors.name}
                </small>
              )}
            </div>

            {/* PHONE */}

            <div
              className="fieldGroup"
              id="booking-phone"
            >
              <label htmlFor="booking-phone-input">
                Mobile number <em>*</em>
              </label>

              <div className="inputWithIcon">
                <FaPhoneAlt />

                <input
                  id="booking-phone-input"
                  autoComplete="tel"
                  inputMode="numeric"
                  name="phone"
                  maxLength={10}
                  placeholder="10-digit mobile number"
                  value={bookingData.phone || ""}
                  onChange={(event) =>
                    update(
                      "phone",
                      event.target.value.replace(/\D/g, "").slice(0, 10)
                    )
                  }
                />
              </div>

              {errors.phone && (
                <small className="bookingError">
                  {errors.phone}
                </small>
              )}
            </div>

            {/* EMAIL */}

            <div
              className="fieldGroup"
              id="booking-email"
            >
              <label htmlFor="booking-email-input">
                Email address <em>*</em>
              </label>

              <div className="inputWithIcon">
                <FaEnvelope />

                <input
                  id="booking-email-input"
                  autoComplete="email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={bookingData.email || ""}
                  onChange={(event) =>
                    update("email", event.target.value)
                  }
                />
              </div>

              {errors.email && (
                <small className="bookingError">
                  {errors.email}
                </small>
              )}
            </div>

            {/* ALTERNATE PHONE */}

            <div
              className="fieldGroup"
              id="booking-alternatePhone"
            >
              <label htmlFor="booking-alternate-input">
                Alternate mobile <span>(optional)</span>
              </label>

              <div className="inputWithIcon">
                <FaPhoneAlt />

                <input
                  id="booking-alternate-input"
                  inputMode="numeric"
                  name="alternatePhone"
                  maxLength={10}
                  placeholder="Alternate number"
                  value={bookingData.alternatePhone || ""}
                  onChange={(event) =>
                    update(
                      "alternatePhone",
                      event.target.value.replace(/\D/g, "").slice(0, 10)
                    )
                  }
                />
              </div>

              {errors.alternatePhone && (
                <small className="bookingError">
                  {errors.alternatePhone}
                </small>
              )}
            </div>

          </div>
        </section>

        {/* 4. INSPECTION ADDRESS */}

        <section className="bookingSection">
          <div className="sectionHeading">
            <span>04</span>

            <div>
              <h2>Inspection address</h2>
              <p>Where should our expert visit?</p>
            </div>
          </div>

          {savedAddresses.length > 0 && (
            <div className="fieldGroup savedAddressSelector">
              <label htmlFor="savedAddress">
                Choose a saved address
              </label>

              <select
                id="savedAddress"
                value={selectedAddressId}
                onChange={handleAddressChange}
              >
                <option value="">Select saved address</option>

                {savedAddresses.map((address) => (
                  <option
                    key={address._id}
                    value={address._id}
                  >
                    {address.label || "Address"} —{" "}
                    {address.houseNumber}, {address.street},{" "}
                    {address.city}
                    {address.isDefault ? " (Default)" : ""}
                  </option>
                ))}
              </select>

              <p className="bookingHint">
                Choose another saved address or edit the details
                below for this booking.
              </p>
            </div>
          )}

          <div className="formGrid">

            {/* HOUSE */}

            <div
              className="fieldGroup"
              id="booking-house"
            >
              <label htmlFor="booking-house-input">
                House / flat number <em>*</em>
              </label>

              <div className="inputWithIcon">
                <FaHome />

                <input
                  id="booking-house-input"
                  autoComplete="address-line1"
                  name="house"
                  placeholder="House, flat, building"
                  value={bookingData.house || ""}
                  onChange={(event) =>
                    update("house", event.target.value)
                  }
                />
              </div>

              {errors.house && (
                <small className="bookingError">
                  {errors.house}
                </small>
              )}
            </div>

            {/* AREA / LOCALITY */}

            <div
              className="fieldGroup"
              id="booking-area"
            >
              <label htmlFor="booking-area-input">
                Area / locality <em>*</em>
              </label>

              <div className="inputWithIcon">
                <FaMapMarkerAlt />

                <input
                  id="booking-area-input"
                  autoComplete="address-line2"
                  name="area"
                  placeholder="Area or locality"
                  value={bookingData.area || ""}
                  onChange={(event) =>
                    update("area", event.target.value)
                  }
                />
              </div>

              {errors.area && (
                <small className="bookingError">
                  {errors.area}
                </small>
              )}
            </div>

            {/* LANDMARK */}

            <div className="fieldGroup">
              <label htmlFor="booking-landmark-input">
                Landmark <span>(optional)</span>
              </label>

              <div className="inputWithIcon">
                <FaMapMarkerAlt />

                <input
                  id="booking-landmark-input"
                  name="landmark"
                  placeholder="Nearby landmark"
                  value={bookingData.landmark || ""}
                  onChange={(event) =>
                    update("landmark", event.target.value)
                  }
                />
              </div>
            </div>

            {/* PINCODE */}

            <div
              className="fieldGroup"
              id="booking-pincode"
            >
              <label htmlFor="booking-pincode-input">
                Pincode <em>*</em>
              </label>

              <div className="inputWithIcon">
                <FaMapPin />

                <input
                  id="booking-pincode-input"
                  autoComplete="postal-code"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="6-digit pincode"
                  value={bookingData.pincode || ""}
                  onChange={(event) =>
                    update(
                      "pincode",
                      event.target.value.replace(/\D/g, "").slice(0, 6)
                    )
                  }
                />
              </div>

              {errors.pincode && (
                <small className="bookingError">
                  {errors.pincode}
                </small>
              )}
            </div>

            {/* CITY */}

            <div
              className="fieldGroup"
              id="booking-city"
            >
              <label htmlFor="booking-city-input">
                City <em>*</em>
              </label>

              <div className="inputWithIcon">
                <FaMapMarkerAlt />

                <input
                  id="booking-city-input"
                  autoComplete="address-level2"
                  placeholder="City"
                  value={bookingData.city || ""}
                  onChange={(event) =>
                    update("city", event.target.value)
                  }
                />
              </div>

              {errors.city && (
                <small className="bookingError">
                  {errors.city}
                </small>
              )}
            </div>

            {/* STATE */}

            <div
              className="fieldGroup"
              id="booking-state"
            >
              <label htmlFor="booking-state-input">
                State <em>*</em>
              </label>

              <div className="inputWithIcon">
                <FaMapMarkerAlt />

                <input
                  id="booking-state-input"
                  autoComplete="address-level1"
                  placeholder="State"
                  value={bookingData.state || ""}
                  onChange={(event) =>
                    update("state", event.target.value)
                  }
                />
              </div>

              {errors.state && (
                <small className="bookingError">
                  {errors.state}
                </small>
              )}
            </div>

          </div>
        </section>

        {/* 5. SCHEDULE */}

        <section className="bookingSection bookingScheduleSection">
          <div className="sectionHeading">
            <span>05</span>

            <div>
              <h2>Choose a visit time</h2>
              <p>Select a date and time that works for you.</p>
            </div>
          </div>

          <div className="formGrid scheduleFields">

            {/* DATE */}

            <div
              className="fieldGroup"
              id="booking-date"
            >
              <label htmlFor="booking-date-input">
                <FaCalendarAlt /> Preferred date <em>*</em>
              </label>

              <input
                className="plainInput"
                id="booking-date-input"
                type="date"
                min={localDateString()}
                value={bookingData.date || ""}
                onChange={(event) =>
                  update("date", event.target.value)
                }
              />

              {errors.date && (
                <small className="bookingError">
                  {errors.date}
                </small>
              )}
            </div>

            {/* TIME */}

            <div
              className="fieldGroup"
              id="booking-time"
            >
              <label htmlFor="booking-time-select">
                <FaClock /> Preferred time slot <em>*</em>
              </label>

              <select
                className="plainInput bookingSelect"
                id="booking-time-select"
                value={bookingData.time || ""}
                onChange={(event) =>
                  update("time", event.target.value)
                }
              >
                <option value="">
                  Select a preferred time
                </option>

                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>

              {errors.time && (
                <small className="bookingError">
                  {errors.time}
                </small>
              )}
            </div>

          </div>

          <p className="scheduleDisclosure">
            This is your preferred visit window. HomGo will contact
            you to confirm the inspection schedule.
          </p>

          {/* ADDITIONAL NOTES */}

          <div className="fieldGroup notesField">
            <label htmlFor="booking-notes-input">
              <FaStickyNote /> Additional instructions{" "}
              <span>(optional)</span>
            </label>

            <textarea
              id="booking-notes-input"
              rows={3}
              maxLength={1000}
              placeholder="Anything our inspection expert should know?"
              value={bookingData.notes || ""}
              onChange={(event) =>
                update("notes", event.target.value)
              }
            />

            <small className="notesCount">
              {(bookingData.notes || "").length}/1000
            </small>
          </div>
        </section>

        {/* CONTINUE TO REVIEW */}

        <footer className="bookingFormFooter">
          <p>
            <FaCheckCircle />
            Free inspection request · No payment required to submit
          </p>

          <button
            type="button"
            className="continueBtn"
            onClick={handleContinue}
          >
            Review booking <FaArrowRight />
          </button>
        </footer>

      </div>
    </main>
  );
}

export default BookingStepOne;
