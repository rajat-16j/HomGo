
import { useState } from "react";
import BookingStepOne from "./BookingStepOne";
import BookingSummary from "./BookingSummary";

function BookingWizard() {
  const [step, setStep] = useState(1);

  const [bookingData, setBookingData] = useState({
    service: "",
    serviceId: "",

    // Retain legacy fields for backend compatibility.
    // They are not displayed in the booking form.
    property: "Apartment",
    bhk: "2 BHK",
    status: "Existing Property",

    name: "",
    phone: "",
    email: "",
    alternatePhone: "",

    house: "",
    area: "",
    propertyArea: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",

    date: "",
    time: "",
    images: [],
    notes: "",
  });

  const nextStep = () => setStep(2);
  const prevStep = () => setStep(1);
  const goToStep = () => setStep(1);

  if (step === 1) {
    return (
      <BookingStepOne
        bookingData={bookingData}
        setBookingData={setBookingData}
        nextStep={nextStep}
      />
    );
  }

  return (
    <BookingSummary
      bookingData={bookingData}
      prevStep={prevStep}
      goToStep={goToStep}
    />
  );
}

export default BookingWizard;
