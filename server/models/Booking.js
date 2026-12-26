<<<<<<< HEAD

import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      unique: true,
      required: true,
    },

    // CUSTOMER ACCOUNT
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // SERVICE
    service: {
      type: String,
      required: true,
      trim: true,
    },

    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },

    painterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Painter",
      default: null,
    },

    // PROPERTY
    property: {
      type: String,
      required: true,
      trim: true,
    },

    bhk: {
      type: String,
      required: true,
      trim: true,
    },

    // PROPERTY AREA IS OPTIONAL
    propertyArea: {
      type: Number,
      required: false,
      min: 1,
      default: undefined,
    },

    status: {
      type: String,
      required: true,
      enum: [
        "New Property",
        "Existing Property",
      ],
    },

    // CUSTOMER DETAILS
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
    },

    phone: {
      type: String,
      required: true,
      match: /^[6-9]\d{9}$/,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    alternatePhone: {
      type: String,
      default: "",
    },

    // ADDRESS
    house: {
      type: String,
      required: true,
      trim: true,
    },

    area: {
      type: String,
      required: true,
      trim: true,
    },

    landmark: {
      type: String,
      default: "",
    },

    city: {
      type: String,
      default: "",
    },

    state: {
      type: String,
      default: "",
    },

    pincode: {
      type: String,
      required: true,
      match: /^[0-9]{6}$/,
    },

    // INSPECTION
    date: {
      type: String,
      required: true,
    },

    time: {
      type: String,
      required: true,
    },

    notes: {
      type: String,
      default: "",
    },

    // BOOKING STATUS
    bookingStatus: {
      type: String,
      enum: [
        "Pending",
        "Confirmed",
        "Assigned",
        "Completed",
        "Cancelled",
      ],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
=======
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
    {
        bookingId: {
            type: String,
            unique: true,
            required: true
        },

        // CUSTOMER ACCOUNT
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        // SERVICE
        service: {
            type: String,
            required: true,
            trim: true
        },

        serviceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Service",
            required: true
        },

        painterId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Painter",
            default: null
        },

        // PROPERTY
        property: {
            type: String,
            required: true,
            trim: true
        },

        bhk: {
            type: String,
            required: true,
            trim: true
        },

        propertyArea: {
            type: Number,
            required: true,
            min: 1
        },

        status: {
            type: String,
            required: true,
            enum: [
                "New Property",
                "Existing Property"
            ]
        },

        // CUSTOMER DETAILS
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 3
        },

        phone: {
            type: String,
            required: true,
            match: /^[6-9]\d{9}$/
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        alternatePhone: {
            type: String,
            default: ""
        },

        // ADDRESS
        house: {
            type: String,
            required: true,
            trim: true
        },

        area: {
            type: String,
            required: true,
            trim: true
        },

        landmark: {
            type: String,
            default: ""
        },

        city: {
            type: String,
            default: ""
        },

        state: {
            type: String,
            default: ""
        },

        pincode: {
            type: String,
            required: true,
            match: /^[0-9]{6}$/
        },

        // INSPECTION
        date: {
            type: String,
            required: true
        },

        time: {
            type: String,
            required: true
        },

        notes: {
            type: String,
            default: ""
        },

        // BOOKING STATUS
        bookingStatus: {
            type: String,
            enum: [
                "Pending",
                "Confirmed",
                "Assigned",
                "Completed",
                "Cancelled"
            ],
            default: "Pending"
        }
    },
    {
        timestamps: true
    }
>>>>>>> origin/main
);

const Booking = mongoose.model("Booking", bookingSchema);

<<<<<<< HEAD
export default Booking;
=======
export default Booking;
>>>>>>> origin/main
