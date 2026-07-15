import BookingStepper from "./BookingStepper";
import "./BookingStepOne.css";
import {
  FaPaintRoller,
  FaBolt,
  FaFan,
  FaBroom,
  FaHammer,
  FaBug,
  FaHome,
  FaBuilding,
  FaWarehouse,
  FaArrowRight,
  FaStar,
  FaCheckCircle
} from "react-icons/fa";

function BookingStepOne({
  bookingData,
  setBookingData,
  nextStep
}) {

  const services = [
    {
      id: 1,
      title: "Painting",
      icon: <FaPaintRoller />
    },
  ];

  const properties = [
    {
      id: 1,
      title: "Apartment",
      icon: <FaBuilding />
    },
    {
      id: 2,
      title: "Villa",
      icon: <FaHome />
    },
    {
      id: 3,
      title: "Independent House",
      icon: <FaHome />
    },
    {
      id: 4,
      title: "Office",
      icon: <FaWarehouse />
    }
  ];

  const bhkList = [
    "1 BHK",
    "2 BHK",
    "3 BHK",
    "4 BHK",
    "5+ BHK"
  ];

  return (

<div className="stepOne">

<div className="bookingContainer">

    <BookingStepper step={1} />

<h1>

Book Free Inspection

</h1>

<p>

Schedule a free inspection and receive a detailed quotation from our certified experts.

</p>

<div className="ratingBox">

<div>

<FaStar className="star"/>

<span>

4.9 Rating

</span>

</div>

<div>

10,000+ Happy Customers

</div>

</div>


<h2>

Choose Service

</h2>

<div className="cardGrid">

{

services.map((item)=>(

<div

key={item.id}

className={
bookingData.service===item.title
?
"selectCard active"
:
"selectCard"
}

onClick={()=>

setBookingData({

...bookingData,

service:item.title

})

}

>

{

bookingData.service===item.title &&

<div className="tick">

<FaCheckCircle/>

</div>

}

<div className="icon">

{item.icon}

</div>

<h3>

{item.title}

</h3>

</div>

))

}

</div>
<h2>

Property Type

</h2>

<div className="cardGrid">

{

properties.map((item)=>(

<div

key={item.id}

className={
bookingData.property===item.title
?
"selectCard active"
:
"selectCard"
}

onClick={()=>

setBookingData({

...bookingData,

property:item.title

})

}

>

{

bookingData.property===item.title &&

<div className="tick">

<FaCheckCircle/>

</div>

}

<div className="icon">

{item.icon}

</div>

<h3>

{item.title}

</h3>

</div>

))

}

</div>

<h2>

BHK Size

</h2>

<div className="bhkGrid">

{

bhkList.map((item)=>(

<button

type="button"

key={item}

className={
bookingData.bhk===item
?
"bhkBtn activeBhk"
:
"bhkBtn"
}

onClick={()=>

setBookingData({

...bookingData,

bhk:item

})

}

>

{item}

</button>

))

}

</div>

<h2>

Property Status

</h2>

<div className="statusBox">

<label>

<input

type="radio"

name="status"

value="New Property"

checked={bookingData.status==="New Property"}

onChange={(e)=>

setBookingData({

...bookingData,

status:e.target.value

})

}

/>

New Property

</label>

<label>

<input

type="radio"

name="status"

value="Existing Property"

checked={bookingData.status==="Existing Property"}

onChange={(e)=>

setBookingData({

...bookingData,

status:e.target.value

})

}

/>

Existing Property

</label>

</div>

<button

type="button"

className="continueBtn"

disabled={

!(

bookingData.service &&

bookingData.property &&

bookingData.bhk &&

bookingData.status

)

}

onClick={nextStep}

>

Continue

<FaArrowRight/>

</button>

</div>

</div>

);

}

export default BookingStepOne;