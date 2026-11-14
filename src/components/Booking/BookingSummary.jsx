
import "./BookingSummary.css";
import BookingStepper from "./BookingStepper";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

import API_URL from "../../config/api";

import {
  FaEdit,
  FaArrowLeft,
  FaCheckCircle
} from "react-icons/fa";

function BookingSummary({
  bookingData,
  prevStep,
  goToStep,
}) {

  const navigate = useNavigate();

  const [termsAccepted, setTermsAccepted] = useState(false);

  const handleBooking = async () => {

    try {

      // ==========================================
      // GET CUSTOMER TOKEN
      // ==========================================

      const customerToken =
        localStorage.getItem("customerToken") ||
        sessionStorage.getItem("customerToken");


      // ==========================================
      // REQUEST HEADERS
      // ==========================================

      const headers = {
        "Content-Type": "application/json",
      };

      // Add customer JWT when available
      if (customerToken) {
        headers.Authorization =
          `Bearer ${customerToken}`;
      }


      // ==========================================
      // CREATE BOOKING
      // ==========================================

      const response = await fetch(
        `${API_URL}/bookings`,
        {
          method: "POST",

          headers,

          body: JSON.stringify(bookingData),
        }
      );


      const data = await response.json();


      // ==========================================
      // HANDLE ERROR
      // ==========================================

      if (!response.ok) {

        alert(
          data.message ||
          "Failed to create booking"
        );

        return;
      }


      // ==========================================
      // SUCCESS
      // ==========================================

      console.log(
        "Booking created successfully:",
        data
      );


      navigate("/booking-success", {
        state: {
          ...bookingData,

          bookingId:
            data.booking.bookingId,
        },
      });


    } catch (error) {

      console.error(
        "Booking error:",
        error
      );

      alert(
        "Unable to connect to server. Please try again."
      );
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
              className="editBtn"
              onClick={() => goToStep(1)}
            >
              <FaEdit />
              Edit
            </button>

          </div>

          <table>

            <tbody>

              <tr>
                <td>Service</td>
                <td>{bookingData.service}</td>
              </tr>

          

            </tbody>

          </table>

        </div>


        {/* CONTACT DETAILS */}

        <div className="reviewSection">

          <div className="reviewHeader">

            <h2>Contact Details</h2>

            <button
              className="editBtn"
              onClick={() => goToStep(1)}
            >
              <FaEdit />
              Edit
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

                <td>
                  {bookingData.alternatePhone || "-"}
                </td>

              </tr>

            </tbody>

          </table>

        </div>


        {/* ADDRESS */}

        <div className="reviewSection">

          <div className="reviewHeader">

            <h2>Property Address</h2>

            <button
              className="editBtn"
              onClick={() => goToStep(1)}
            >
              <FaEdit />
              Edit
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

                <td>
                  {bookingData.landmark || "-"}
                </td>

              </tr>

              <tr>
                <td>City</td>

                <td>
                  {bookingData.city || "-"}
                </td>

              </tr>

              <tr>
                <td>State</td>

                <td>
                  {bookingData.state || "-"}
                </td>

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
              className="editBtn"
              onClick={() => goToStep(1)}
            >
              <FaEdit />
              Edit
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

                <td>
                  {bookingData.notes || "-"}
                </td>

              </tr>

            </tbody>

          </table>

        </div>


        {/* BOOKING INFO */}

        <div className="bookingInfo">

          <div className="bookingItem">

            <span>
              Inspection Charge
            </span>

            <strong className="freeText">
              FREE
            </strong>

          </div>


          <div className="bookingItem">

            <span>
              Expected Visit
            </span>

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

            <h3>
              Free Home Inspection
            </h3>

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
          >
            <FaArrowLeft />
            Back
          </button>


          <button
            type="button"
            className="confirmBtn"
            onClick={handleBooking}
            disabled={!termsAccepted}
          >
            Confirm Booking
          </button>

        </div>

      </div>

    </div>

  );

}

export default BookingSummary;
