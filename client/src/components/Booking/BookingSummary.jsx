import "./BookingSummary.css";
import BookingStepper from "./BookingStepper";
import { useNavigate } from "react-router-dom";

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

  const handleBooking = () => {

    const bookingId =
      "HMG" +
      new Date().getFullYear() +
      Math.floor(Math.random() * 100000);

    navigate("/booking-success", {
      state: {
        ...bookingData,
        bookingId,
      },
    });

  };

  return (

    <div className="reviewPage">

      <div className="reviewContainer">

        <BookingStepper step={5} />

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

              <tr>
                <td>Property Type</td>
                <td>{bookingData.property}</td>
              </tr>

              <tr>
                <td>BHK</td>
                <td>{bookingData.bhk}</td>
              </tr>

              <tr>
                <td>Property Status</td>
                <td>{bookingData.status}</td>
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
              onClick={() => goToStep(2)}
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
              onClick={() => goToStep(3)}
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
              className="editBtn"
              onClick={() => goToStep(4)}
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
                <td>{bookingData.notes || "-"}</td>
              </tr>

            </tbody>

          </table>

        </div>

        {/* BOOKING INFO */}

        <div className="bookingInfo">

          <div className="bookingItem">

            <span>Inspection Charge</span>

            <strong className="freeText">
              FREE
            </strong>

          </div>

          <div className="bookingItem">

            <span>Expected Visit</span>

            <strong>
              {bookingData.date || "--"} | {bookingData.time || "--"}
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

            <input type="checkbox" required />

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
          >
            Confirm Booking
          </button>

        </div>

      </div>

    </div>

  );

}

export default BookingSummary;