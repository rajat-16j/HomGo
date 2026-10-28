import "./BookingStepper.css";

function BookingStepper({ step }) {
  const steps = ["Booking details", "Review & confirm"];

  return (
    <div className="stepper" aria-label={`Step ${step} of 2`}>
      <div className="stepHeader">
        <h3>Step {step} of 2</h3>
        <span>{step === 1 ? "50%" : "100%"}</span>
      </div>
      <div className="progress">
        <div className="progressFill" style={{ width: `${step * 50}%` }} />
      </div>
      <div className="stepNames">
        {steps.map((item, index) => (
          <span key={item} className={index + 1 === step ? "active" : index + 1 < step ? "completed" : ""}>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export default BookingStepper;
