import "./BookingStepFour.css";
import BookingStepper from "./BookingStepper";

import {
  FaCalendarAlt,
  FaClock,
  FaStickyNote,
  FaArrowLeft,
  FaArrowRight,
} from "react-icons/fa";

function BookingStepFour({
  bookingData,
  setBookingData,
  nextStep,
  prevStep,
}) {

  const timeSlots = [
    "09:00 AM - 11:00 AM",
    "11:00 AM - 01:00 PM",
    "01:00 PM - 03:00 PM",
    "03:00 PM - 05:00 PM",
    "05:00 PM - 07:00 PM",
  ];

  const handleDateChange = (e) => {
    setBookingData({
      ...bookingData,
      date: e.target.value,
    });
  };

  const handleTimeSelect = (slot) => {
    setBookingData({
      ...bookingData,
      time: slot,
    });
  };

  const handleNotesChange = (e) => {
    setBookingData({
      ...bookingData,
      notes: e.target.value,
    });
  };

  const isValid =
    bookingData.date !== "" &&
    bookingData.time !== "";

  return (
    <div className="stepFour">

      <div className="scheduleContainer">

        <BookingStepper step={4} />

        <h1>Schedule Inspection</h1>

        <p>
          Select your preferred inspection date and time.
        </p>

        <div className="inputGroup">

          <label>
            <FaCalendarAlt />
            Preferred Date
          </label>

          <input
            type="date"
            value={bookingData.date}
            onChange={handleDateChange}
            min={new Date().toISOString().split("T")[0]}
          />

        </div>

        <h2>
          <FaClock />
          Choose Time Slot
        </h2>

        <div className="timeGrid">

          {timeSlots.map((slot) => (

            <div
              key={slot}
              className={
                bookingData.time === slot
                  ? "timeCard active"
                  : "timeCard"
              }
              onClick={() => handleTimeSelect(slot)}
            >
              {slot}
            </div>

          ))}

        </div>
                <h2>
          <FaStickyNote />
          Additional Notes
        </h2>

        <div className="notesBox">

          <textarea
            rows="5"
            placeholder="Any special instructions for our expert? (Optional)"
            value={bookingData.notes}
            onChange={handleNotesChange}
          />

        </div>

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
            className="nextBtn"
            disabled={!isValid}
            onClick={nextStep}
          >
            Continue
            <FaArrowRight />
          </button>

        </div>

      </div>

    </div>
  );
}

export default BookingStepFour;