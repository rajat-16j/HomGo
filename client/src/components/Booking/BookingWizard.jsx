import { useState } from "react";

import BookingStepOne from "./BookingStepOne";
import BookingStepTwo from "./BookingStepTwo";
import BookingStepThree from "./BookingStepThree";
import BookingStepFour from "./BookingStepFour";
import BookingSummary from "./BookingSummary";

function BookingWizard() {

  const [step, setStep] = useState(1);

  const [bookingData, setBookingData] = useState({

    // Property Details
    service: "",
    property: "",
    bhk: "",
    status: "",

    // Contact Details
    name: "",
    phone: "",
    email: "",
    alternatePhone: "",

    // Address
    house: "",
    area: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",

    // Schedule
    date: "",
    time: "",

    // Extra
    images: [],
    notes: ""

  });

  // Next Step
  const nextStep = () => {
    setStep((prev) => prev + 1);
  };

  // Previous Step
  const prevStep = () => {
    setStep((prev) => prev - 1);
  };

  // Jump to Any Step (Review Page Edit)
  const goToStep = (stepNumber) => {
    setStep(stepNumber);
  };

  switch (step) {

    case 1:
      return (
        <BookingStepOne
          bookingData={bookingData}
          setBookingData={setBookingData}
          nextStep={nextStep}
        />
      );

    case 2:
      return (
        <BookingStepTwo
          bookingData={bookingData}
          setBookingData={setBookingData}
          nextStep={nextStep}
          prevStep={prevStep}
        />
      );

    case 3:
      return (
        <BookingStepThree
          bookingData={bookingData}
          setBookingData={setBookingData}
          nextStep={nextStep}
          prevStep={prevStep}
        />
      );

    case 4:
  return (
    <BookingStepFour
      bookingData={bookingData}
      setBookingData={setBookingData}
      nextStep={nextStep}
      prevStep={prevStep}
    />
  );

    case 5:
      return (
        <BookingSummary
          bookingData={bookingData}
          prevStep={prevStep}
          goToStep={goToStep}
        />
      );

    default:
      return null;
  }

}

export default BookingWizard;