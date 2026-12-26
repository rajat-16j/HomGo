
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import servicesRoutes from "./routes/servicesRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import painterRoutes from "./routes/painterRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import supportRoutes from "./routes/supportRoutes.js";
import enquiryRoutes from "./routes/enquiryRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
<<<<<<< HEAD
import quotationRoutes from "./routes/quotationRoutes.js";
=======
>>>>>>> origin/main

import connectDB from "./config/db.js";

dotenv.config();

const app = express();

// ==========================================
// CORS CONFIGURATION
// ==========================================

const allowedOrigins = [
<<<<<<< HEAD
  "http://localhost:5173",
  "http://127.0.0.1:5173",
=======
>>>>>>> origin/main
  "https://homgo.vercel.app",
];

const corsOptions = {
  origin: function (origin, callback) {
<<<<<<< HEAD
=======
    // Allow requests without an Origin header
>>>>>>> origin/main
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(
      new Error(`CORS blocked for origin: ${origin}`)
    );
  },

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
  ],

<<<<<<< HEAD
  credentials: true,

=======
>>>>>>> origin/main
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));

// ==========================================
// BODY PARSING MIDDLEWARE
// ==========================================

app.use(express.json({ limit: "10mb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  })
);

// ==========================================
<<<<<<< HEAD
=======
// DATABASE
// ==========================================

connectDB();

// ==========================================
>>>>>>> origin/main
// API ROUTES
// ==========================================

app.use("/api/services", servicesRoutes);

app.use("/api/bookings", bookingRoutes);

app.use("/api/painters", painterRoutes);

app.use("/api/admin", adminRoutes);

app.use("/api/users", userRoutes);

app.use("/api/notifications", notificationRoutes);

app.use("/api/support", supportRoutes);

app.use("/api/payments", paymentRoutes);

app.use("/api/reports", reportRoutes);

app.use("/api/enquiries", enquiryRoutes);

<<<<<<< HEAD
// QUOTATION ROUTES
app.use("/api/quotations", quotationRoutes);

=======
>>>>>>> origin/main
// ==========================================
// TEST ROUTE
// ==========================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "HomGo backend is running successfully",
  });
});

// ==========================================
// ERROR HANDLER
// ==========================================

app.use((err, req, res, next) => {
  console.error("Server Error:", err.message);

<<<<<<< HEAD
  res.status(
    err.message.startsWith("CORS blocked") ? 403 : 500
  ).json({
=======
  res.status(err.message.startsWith("CORS blocked") ? 403 : 500).json({
>>>>>>> origin/main
    success: false,
    message: err.message || "Internal server error",
  });
});

// ==========================================
<<<<<<< HEAD
// SERVER STARTUP
=======
// SERVER
>>>>>>> origin/main
// ==========================================

const PORT = process.env.PORT || 5000;

<<<<<<< HEAD
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(
        `HomGo backend running on port ${PORT}`
      );
    });
  } catch (error) {
    console.error("Backend startup failed:", error);
    process.exit(1);
  }
};

startServer();
=======
app.listen(PORT, () => {
  console.log(`HomGo backend running on port ${PORT}`);
});
>>>>>>> origin/main
