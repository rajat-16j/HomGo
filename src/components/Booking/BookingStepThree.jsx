import BookingStepper from "./BookingStepper";
import "./BookingStepThree.css";
import { useState } from "react";

import {
  FaHome,
  FaMapMarkerAlt,
  FaLocationArrow,
  FaMapPin,
  FaRulerCombined,
  FaArrowLeft,
  FaArrowRight
} from "react-icons/fa";

function BookingStepThree({
  bookingData,
  setBookingData,
  nextStep,
  prevStep
}) {

  const [errors, setErrors] = useState({});

  const validateField = (name, value) => {

    let error = "";

    switch (name) {

      case "house":

        if (!value.trim()) {
          error = "House / Flat number is required";
        }

        break;

      case "area":

        if (!value.trim()) {
          error = "Area / Locality is required";
        }

        break;

      case "propertyArea":

        if (!value || Number(value) <= 0) {
          error = "Enter a valid property area";
        }

        break;

      case "pincode":

        if (!/^[0-9]{6}$/.test(value)) {
          error = "Enter a valid 6 digit pincode";
        }

        break;

      default:
        break;
    }

    setErrors((prev) => ({
      ...prev,
      [name]: error
    }));
  };


  const handleChange = (e) => {

    let { name, value } = e.target;

    if (name === "pincode") {

      value = value
        .replace(/\D/g, "")
        .slice(0, 6);
    }

    if (name === "propertyArea") {

      value = value
        .replace(/\D/g, "");
    }

    setBookingData({
      ...bookingData,
      [name]: value
    });

    validateField(name, value);
  };


  const isValid =
    bookingData.house.trim() !== "" &&
    bookingData.area.trim() !== "" &&
    bookingData.propertyArea &&
    Number(bookingData.propertyArea) > 0 &&
    /^[0-9]{6}$/.test(bookingData.pincode);


  return (

    <div className="stepThree">

      <div className="addressContainer">

        <BookingStepper step={3} />

        <h1>
          Property Address
        </h1>

        <p>
          Tell us where our expert should visit.
        </p>


        <div className="addressGrid">


          {/* HOUSE / FLAT */}

          <div className="inputGroup">

            <label>
              House / Flat Number
            </label>

            <div
              className={`inputBox ${
                errors.house
                  ? "errorBorder"
                  : bookingData.house
                    ? "successBorder"
                    : ""
              }`}
            >

              <FaHome className="inputIcon" />

              <input
                type="text"
                name="house"
                placeholder="House / Flat Number"
                value={bookingData.house}
                onChange={handleChange}
              />

            </div>

            {errors.house && (
              <small className="error">
                {errors.house}
              </small>
            )}

          </div>


          {/* LOCALITY */}

          <div className="inputGroup">

            <label>
              Area / Locality
            </label>

            <div
              className={`inputBox ${
                errors.area
                  ? "errorBorder"
                  : bookingData.area
                    ? "successBorder"
                    : ""
              }`}
            >

              <FaMapMarkerAlt className="inputIcon" />

              <input
                type="text"
                name="area"
                placeholder="Area / Locality"
                value={bookingData.area}
                onChange={handleChange}
              />

            </div>

            {errors.area && (
              <small className="error">
                {errors.area}
              </small>
            )}

          </div>


          {/* PROPERTY AREA */}

          <div className="inputGroup">

            <label>
              Property Area (sq.ft)
            </label>

            <div
              className={`inputBox ${
                errors.propertyArea
                  ? "errorBorder"
                  : bookingData.propertyArea
                    ? "successBorder"
                    : ""
              }`}
            >

              <FaRulerCombined className="inputIcon" />

              <input
                type="text"
                name="propertyArea"
                placeholder="Enter area in sq.ft"
                value={bookingData.propertyArea || ""}
                onChange={handleChange}
              />

            </div>

            {errors.propertyArea && (
              <small className="error">
                {errors.propertyArea}
              </small>
            )}

          </div>


          {/* LANDMARK */}

          <div className="inputGroup">

            <label>
              Landmark (Optional)
            </label>

            <div className="inputBox">

              <FaLocationArrow className="inputIcon" />

              <input
                type="text"
                name="landmark"
                placeholder="Nearby Landmark"
                value={bookingData.landmark}
                onChange={handleChange}
              />

            </div>

          </div>


          {/* PINCODE */}

          <div className="inputGroup">

            <label>
              Pincode
            </label>

            <div
              className={`inputBox ${
                errors.pincode
                  ? "errorBorder"
                  : bookingData.pincode
                    ? "successBorder"
                    : ""
              }`}
            >

              <FaMapPin className="inputIcon" />

              <input
                type="text"
                name="pincode"
                placeholder="6 Digit Pincode"
                maxLength={6}
                value={bookingData.pincode}
                onChange={handleChange}
              />

            </div>

            {errors.pincode && (
              <small className="error">
                {errors.pincode}
              </small>
            )}

          </div>


          {/* CITY */}

          <div className="inputGroup">

            <label>
              City
            </label>

            <div className="inputBox disabledInput">

              <FaMapMarkerAlt className="inputIcon" />

              <input
                type="text"
                name="city"
                placeholder="Will be auto-filled"
                value={bookingData.city}
                disabled
                readOnly
              />

            </div>

          </div>


          {/* STATE */}

          <div className="inputGroup">

            <label>
              State
            </label>

            <div className="inputBox disabledInput">

              <FaMapMarkerAlt className="inputIcon" />

              <input
                type="text"
                name="state"
                placeholder="Will be auto-filled"
                value={bookingData.state}
                disabled
                readOnly
              />

            </div>

          </div>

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

export default BookingStepThree;