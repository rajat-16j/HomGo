import BookingStepper from "./BookingStepper";
import "./BookingStepTwo.css";
import { useState } from "react";

import {
  FaUser,
  FaPhoneAlt,
  FaEnvelope,
  FaArrowLeft,
  FaArrowRight
} from "react-icons/fa";

function BookingStepTwo({

  bookingData,
  setBookingData,
  nextStep,
  prevStep

}) {

  const [errors,setErrors]=useState({});

  const validateField=(name,value)=>{

    let error="";

    switch(name){

      case "name":

        if(!value.trim()){

          error="Full name is required";

        }
        else if(value.trim().length<3){

          error="Name must contain at least 3 characters";

        }

      break;

      case "phone":

        if(!/^[6-9]\d{9}$/.test(value)){

          error="Enter a valid 10 digit mobile number";

        }

      break;

      case "email":

        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)){

          error="Enter a valid email address";

        }

      break;

      default:

      break;

    }

    setErrors((prev)=>({

      ...prev,

      [name]:error

    }));

  };

  const handleChange=(e)=>{

    let {name,value}=e.target;

    if(name==="phone" || name==="alternatePhone"){

      value=value.replace(/\D/g,"").slice(0,10);

    }

    setBookingData({

      ...bookingData,

      [name]:value

    });

    validateField(name,value);

  };

  const isValid=

  bookingData.name.trim().length>=3 &&

  /^[6-9]\d{9}$/.test(bookingData.phone) &&

  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bookingData.email);

  return(

<div className="stepTwo">

<div className="contactContainer">

    <BookingStepper step={2} />

<h1>

Contact Details

</h1>

<p>

We'll use these details to confirm your inspection booking.

</p>

<div className="contactGrid">

<div className="inputGroup">

<label>

Full Name

</label>

<div className={`inputBox ${

errors.name

?

"errorBorder"

:

bookingData.name

?

"successBorder"

:

""

}`}>

<FaUser className="inputIcon"/>

<input

type="text"

name="name"

placeholder="Enter your full name"

value={bookingData.name}

onChange={handleChange}

/>

</div>

{

errors.name &&

<small className="error">

{errors.name}

</small>

}

</div>

<div className="inputGroup">

<label>

Mobile Number

</label>

<div className={`inputBox ${

errors.phone

?

"errorBorder"

:

bookingData.phone

?

"successBorder"

:

""

}`}>

<FaPhoneAlt className="inputIcon"/>

<input

type="tel"

name="phone"

placeholder="9876543210"

maxLength={10}

value={bookingData.phone}

onChange={handleChange}

/>

</div>

{

errors.phone &&

<small className="error">

{errors.phone}

</small>

}

</div>
<div className="inputGroup">

<label>

Email Address

</label>

<div className={`inputBox ${

errors.email

?

"errorBorder"

:

bookingData.email

?

"successBorder"

:

""

}`}>

<FaEnvelope className="inputIcon"/>

<input

type="email"

name="email"

placeholder="Enter your email address"

value={bookingData.email}

onChange={handleChange}

/>

</div>

{

errors.email &&

<small className="error">

{errors.email}

</small>

}

</div>

<div className="inputGroup">

<label>

Alternate Mobile Number

</label>

<div className="inputBox">

<FaPhoneAlt className="inputIcon"/>

<input

type="tel"

name="alternatePhone"

placeholder="Optional"

maxLength={10}

value={bookingData.alternatePhone}

onChange={handleChange}

/>

</div>

</div>

</div>

<div className="buttonGroup">

<button

type="button"

className="backBtn"

onClick={prevStep}

>

<FaArrowLeft/>

Back

</button>

<button

type="button"

className="nextBtn"

disabled={!isValid}

onClick={nextStep}

>

Continue

<FaArrowRight/>

</button>

</div>

</div>

</div>

);

}

export default BookingStepTwo;