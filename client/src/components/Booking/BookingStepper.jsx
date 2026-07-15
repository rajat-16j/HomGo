import "./BookingStepper.css";

function BookingStepper({ step }) {

  const steps = [
    "Property",
    "Contact",
    "Address",
    "Schedule",
    "Review"
  ];

  return (

    <div className="stepper">

      <div className="stepHeader">

        <h3>
          Step {step} of 5
        </h3>

        <span>
          {step * 20}%
        </span>

      </div>

      <div className="progress">

        <div
          className="progressFill"
          style={{
            width: `${step * 20}%`
          }}
        ></div>

      </div>

      <div className="stepNames">

        {

          steps.map((item,index)=>(

            <span

            key={index}

            className={
              index+1===step
              ?
              "active"
              :
              index+1<step
              ?
              "completed"
              :
              ""
            }

            >

            {item}

            </span>

          ))

        }

      </div>

    </div>

  );

}

export default BookingStepper;