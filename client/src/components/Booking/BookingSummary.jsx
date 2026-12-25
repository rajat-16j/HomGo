
import "./BookingSummary.css";
import BookingStepper from "./BookingStepper";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

import API_URL from "../../config/api";

import {
  FaEdit,
  FaArrowLeft,
  FaCheckCircle,
} from "react-icons/fa";

function BookingSummary({
  bookingData,
  prevStep,
  goToStep,
}) {
  const navigate = useNavigate();

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleBooking = async () => {
    if (loading) return;

    if (!bookingData.email?.trim()) {
      alert("Email address is required.");
      goToStep(1);
      return;
    }

    if (!termsAccepted) {
      alert("Please accept the Terms & Conditions.");
      return;
    }

    setLoading(true);

    try {
      const customerToken =
        localStorage.getItem("customerToken") ||
        sessionStorage.getItem("customerToken");

      const headers = {
        "Content-Type": "application/json",
      };

      if (customerToken) {
        headers.Authorization = `Bearer ${customerToken}`;
      }

      // Prepare booking payload.
      // Property area is optional.
      const rawPropertyArea = bookingData.propertyArea;

      const bookingPayload = {
        ...bookingData,

        name: (bookingData.name || "").trim(),
        phone: (bookingData.phone || "").trim(),
        email: bookingData.email.trim().toLowerCase(),

        // Send a number only when a valid area is provided.
        propertyArea:
          rawPropertyArea === "" ||
          rawPropertyArea === null ||
          rawPropertyArea === undefined
            ? undefined
            : Number(rawPropertyArea),

        service: bookingData.service,
        serviceId: bookingData.serviceId,

        property: bookingData.property || "Apartment",
        bhk: bookingData.bhk || "2 BHK",
        status: bookingData.status || "Existing Property",
      };

      // Remove propertyArea if it is not provided.
      if (
        bookingPayload.propertyArea === undefined
      ) {
        delete bookingPayload.propertyArea;
      }

      // Reject invalid values only when the user entered one.
      if (
        bookingPayload.propertyArea !== undefined &&
        (
          !Number.isFinite(bookingPayload.propertyArea) ||
          bookingPayload.propertyArea <= 0
        )
      ) {
        alert("Enter a valid property area in square feet.");
        goToStep(1);
        setLoading(false);
        return;
      }

      const response = await fetch(
        `${API_URL}/bookings`,
        {
          method: "POST",
          headers,
          body: JSON.stringify(bookingPayload),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.success === false) {
        throw new Error(
          data.message ||
          data.error ||
          "Failed to create booking."
        );
      }

      console.log("Booking created successfully:", data);

      navigate("/booking-success", {
        state: {
          ...bookingPayload,
          bookingId: data.booking?.bookingId,
        },
      });

    } catch (error) {
      console.error("Booking error:", error);
      alert(error.message || "Unable to create booking.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reviewPage">
      <div className="reviewContainer">

        <BookingStepper step={2} />

        <h1>Review Your Booking</h1>

        <p>
          Please verify all details before confirming your booking.
        </p>

        {/* PROPERTY DETAILS */}
        <div className="reviewSection">
          <div className="reviewHeader">
            <h2>Property Details</h2>

            <button
              type="button"
              className="editBtn"
              onClick={() => goToStep(1)}
            >
              <FaEdit /> Edit
            </button>
          </div>

          <table>
            <tbody>
              <tr>
                <td>Service</td>
                <td>{bookingData.service}</td>
              </tr>

              <tr>
                <td>Property Area</td>
                <td>
                  {bookingData.propertyArea
                    ? `${bookingData.propertyArea} sq. ft.`
                    : "Not provided"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* CONTACT DETAILS */}
        <div className="reviewSection">
          <div className="reviewHeader">
            <h2>Contact Details</h2>

            <button
              type="button"
              className="editBtn"
              onClick={() => goToStep(1)}
            >
              <FaEdit /> Edit
            </button>
          </div>

          <table>
            <tbody>
              <tr>
                <td>Full Name</td>
                <td>{bookingData.name}</td>
              </tr>

              <tr>
                <td>Mobile Number</td>
                <td>{bookingData.phone}</td>
              </tr>

              <tr>
                <td>Email</td>
                <td>{bookingData.email}</td>
              </tr>

              <tr>
                <td>Alternate Number</td>
                <td>{bookingData.alternatePhone || "-"}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* ADDRESS */}
        <div className="reviewSection">
          <div className="reviewHeader">
            <h2>Property Address</h2>

            <button
              type="button"
              className="editBtn"
              onClick={() => goToStep(1)}
            >
              <FaEdit /> Edit
            </button>
          </div>

          <table>
            <tbody>
              <tr>
                <td>House / Flat</td>
                <td>{bookingData.house}</td>
              </tr>

              <tr>
                <td>Area / Locality</td>
                <td>{bookingData.area}</td>
              </tr>

              <tr>
                <td>Landmark</td>
                <td>{bookingData.landmark || "-"}</td>
              </tr>

              <tr>
                <td>City</td>
                <td>{bookingData.city || "-"}</td>
              </tr>

              <tr>
                <td>State</td>
                <td>{bookingData.state || "-"}</td>
              </tr>

              <tr>
                <td>Pincode</td>
                <td>{bookingData.pincode}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* SCHEDULE */}
        <div className="reviewSection">
          <div className="reviewHeader">
            <h2>Inspection Schedule</h2>

            <button
              type="button"
              className="editBtn"
              onClick={() => goToStep(1)}
            >
              <FaEdit /> Edit
            </button>
          </div>

          <table>
            <tbody>
              <tr>
                <td>Inspection Date</td>
                <td>{bookingData.date}</td>
              </tr>

              <tr>
                <td>Inspection Time</td>
                <td>{bookingData.time}</td>
              </tr>

              <tr>
                <td>Additional Notes</td>
                <td>{bookingData.notes || "-"}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* BOOKING INFO */}
        <div className="bookingInfo">
          <div className="bookingItem">
            <span>Inspection Charge</span>
            <strong className="freeText">FREE</strong>
          </div>

          <div className="bookingItem">
            <span>Expected Visit</span>
            <strong>
              {bookingData.date || "--"} |{" "}
              {bookingData.time || "--"}
            </strong>
          </div>
        </div>

        {/* FREE INSPECTION */}
        <div className="freeInspection">
          <FaCheckCircle className="successIcon" />

          <div>
            <h3>Free Home Inspection</h3>

            <p>
              Our certified expert will visit your property,
              inspect the site and provide a detailed quotation.
              No inspection charges will be applied.
            </p>
          </div>
        </div>

        {/* TERMS */}
        <div className="termsBox">
          <label>
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) =>
                setTermsAccepted(e.target.checked)
              }
            />

            I confirm that all the information provided above is
            correct and I agree to the Terms & Conditions.
          </label>
        </div>

        {/* BUTTONS */}
        <div className="buttonGroup">
          <button
            type="button"
            className="backBtn"
            onClick={prevStep}
            disabled={loading}
          >
            <FaArrowLeft /> Back
          </button>

          <button
            type="button"
            className="confirmBtn"
            onClick={handleBooking}
            disabled={!termsAccepted || loading}
          >
            {loading ? "Creating Booking..." : "Confirm Booking"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default BookingSummary;
