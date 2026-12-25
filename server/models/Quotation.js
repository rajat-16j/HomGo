
import mongoose from "mongoose";

const quotationItemSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      required: true,
      trim: true,
    },
    putty: {
      type: String,
      default: "",
      trim: true,
    },
    primer: {
      type: String,
      default: "",
      trim: true,
    },
    topCoat: {
      type: String,
      default: "",
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
    },
    unit: {
      type: String,
      default: "sq.ft",
      trim: true,
    },
    rate: {
      type: Number,
      required: true,
      min: 0,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: true }
);

const paymentMilestoneSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    percentage: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    amount: {
      type: Number,
      min: 0,
      required: true,
    },
    dueDate: {
      type: Date,
      default: null,
    },
  },
  { _id: true }
);

const quotationSchema = new mongoose.Schema(
  {
    quotationNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      index: true,
    },

    customer: {
      name: {
        type: String,
        required: true,
        trim: true,
      },
      phone: {
        type: String,
        required: true,
        trim: true,
      },
      email: {
        type: String,
        default: "",
        trim: true,
      },
      address: {
        type: String,
        default: "",
        trim: true,
      },
    },

    contractorName: {
      type: String,
      default: "HomGo Authorized Contractor",
      trim: true,
    },

    items: {
      type: [quotationItemSchema],
      validate: {
        validator: (items) => items.length > 0,
        message: "At least one quotation item is required.",
      },
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    discount: {
      type: Number,
      min: 0,
      default: 0,
    },

    taxRate: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    taxAmount: {
      type: Number,
      min: 0,
      default: 0,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    paymentSchedule: {
      type: [paymentMilestoneSchema],
      default: [],
    },

    termsAndConditions: {
      type: [String],
      default: [],
    },

    remarks: {
      type: String,
      default: "",
      trim: true,
    },

    sitePhotos: {
      type: [String],
      default: [],
    },

    validUntil: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["Draft", "Sent", "Accepted", "Rejected"],
      default: "Draft",
    },

    createdBy: {
      type: String,
      default: "Admin",
    },
  },
  {
    timestamps: true,
  }
);

quotationSchema.index({
  bookingId: 1,
  createdAt: -1,
});

const Quotation = mongoose.model(
  "Quotation",
  quotationSchema
);

export default Quotation;
