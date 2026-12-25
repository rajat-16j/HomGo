import "./BookingSuccess.css";
import generateReceipt from "../../utils/generateReceipt";

import { useLocation, useNavigate } from "react-router-dom";

import {
  FaCheckCircle,
  FaDownload,
  FaHome,
  FaRedo,
  FaUser,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaClock
} from "react-icons/fa";

function BookingSuccess() {

  const navigate = useNavigate();

  const { state } = useLocation();

  const bookingData = state;

  if (!bookingData) {

    return (

      <div className="successPage">

        <div className="successContainer">

          <h1>No Booking Found</h1>

          <button
            className="homeBtn"
            onClick={() => navigate("/")}
          >
            Go Home
          </button>

        </div>

      </div>

    );

  }

  const handleDownload = () => {

    generateReceipt(bookingData);

  };

  return (

    <div className="successPage">

      <div className="successContainer">

        <div className="successTop">

          <FaCheckCircle className="successTick" />

          <h1>Booking Confirmed!</h1>

          <p>

            Your home inspection request has been submitted successfully.
            Our expert will contact you soon.

          </p>

        </div>

        <div className="bookingIdBox">

          <span>Booking ID</span>

          <h2>{bookingData.bookingId}</h2>

        </div>

        {/* CUSTOMER DETAILS */}

        <div className="detailCard">

          <h3>

            <FaUser />

            Customer Details

          </h3>

          <div className="detailGrid">

            <div>

              <label>

                <FaUser />

                Full Name

              </label>

              <span>{bookingData.name}</span>

            </div>

            <div>

              <label>

                <FaPhoneAlt />

                Mobile

              </label>

              <span>{bookingData.phone}</span>

            </div>

            <div>

              <label>

                <FaEnvelope />

                Email

              </label>

              <span>{bookingData.email}</span>

            </div>

            <div>

              <label>

                <FaPhoneAlt />

                Alternate Number

              </label>

              <span>{bookingData.alternatePhone || "-"}</span>

            </div>

          </div>

        </div>

        {/* PROPERTY DETAILS */}

        <div className="detailCard">

          <h3>

            🏠 Property Details

          </h3>

          <div className="detailGrid">

            <div>

              <label>Service</label>

              <span>{bookingData.service}</span>

            </div>

            <div>

              <label>Property Type</label>

              <span>{bookingData.property}</span>

            </div>

            <div>

              <label>BHK</label>

              <span>{bookingData.bhk}</span>

            </div>

            <div>

              <label>Status</label>

              <span>{bookingData.status}</span>

            </div>

          </div>

        </div>
                {/* ADDRESS */}

        <div className="detailCard">

          <h3>

            <FaMapMarkerAlt />

            Property Address

          </h3>

          <div className="detailGrid">

            <div>

              <label>House / Flat</label>

              <span>{bookingData.house}</span>

            </div>

            <div>

              <label>Area / Locality</label>

              <span>{bookingData.area}</span>

            </div>

            <div>

              <label>Landmark</label>

              <span>{bookingData.landmark || "-"}</span>

            </div>

            <div>

              <label>City</label>

              <span>{bookingData.city || "-"}</span>

            </div>

            <div>

              <label>State</label>

              <span>{bookingData.state || "-"}</span>

            </div>

            <div>

              <label>Pincode</label>

              <span>{bookingData.pincode}</span>

            </div>

          </div>

        </div>

        {/* SCHEDULE */}

        <div className="detailCard">

          <h3>

            <FaCalendarAlt />

            Inspection Schedule

          </h3>

          <div className="detailGrid">

            <div>

              <label>

                <FaCalendarAlt />

                Date

              </label>

              <span>{bookingData.date}</span>

            </div>

            <div>

              <label>

                <FaClock />

                Time Slot

              </label>

              <span>{bookingData.time}</span>

            </div>

            <div className="fullWidth">

              <label>Additional Notes</label>

              <span>{bookingData.notes || "-"}</span>

            </div>

          </div>

        </div>

        {/* SUCCESS MESSAGE */}

        <div className="successBanner">

          <FaCheckCircle className="bannerIcon" />

          <div>

            <h3>Free Home Inspection</h3>

            <p>

              Our certified inspection expert will visit your property
              on the selected date and time. There are absolutely no
              inspection charges.

            </p>

          </div>

        </div>

        {/* BUTTONS */}

        <div className="successButtons">

          <button
            className="downloadBtn"
            onClick={handleDownload}
          >

            <FaDownload />

            Download Receipt

          </button>

          <button
            className="homeBtn"
            onClick={() => navigate("/")}
          >

            <FaHome />

            Home

          </button>

          <button
            className="bookAgainBtn"
            onClick={() => navigate("/book-inspection")}
          >

            <FaRedo />

            Book Again

          </button>

        </div>

      </div>

    </div>

  );

}

export default BookingSuccess;