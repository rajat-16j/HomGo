import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import logo from "../assets/logo.png";

const generateReceipt = (bookingData) => {

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4"
  });

  /* =========================
     PAGE BACKGROUND
  ========================= */

  doc.setFillColor(248, 250, 252);
  doc.rect(0, 0, 210, 297, "F");

  /* =========================
     HEADER
  ========================= */

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 42, "F");

  /* =========================
     COMPANY LOGO
  ========================= */

  /* =========================
   COMPANY LOGO
========================= */

doc.addImage(
  logo,
  "PNG",
  10,      // X
  4,       // Y
  42,      // Width (increased)
  42       // Height (increased)
);

/* =========================
   COMPANY NAME
========================= */

doc.setFont("helvetica", "bold");
doc.setFontSize(30);

// Hom
doc.setTextColor(255,255,255);
doc.text("Hom", 55, 20);

// Go (move closer)
doc.setTextColor(59,130,246);
doc.text("Go", 78, 20);

// Tagline
doc.setFontSize(11);
doc.setTextColor(226,232,240);

doc.text(
  "Professional Home Inspection Services",
  55,
  30
);

  /* =========================
     RECEIPT TITLE
  ========================= */

  doc.setFillColor(37, 99, 235);

  doc.roundedRect(
    15,
    50,
    180,
    15,
    2,
    2,
    "F"
  );

  doc.setFontSize(16);

  doc.setTextColor(255);

  doc.text(
    "INSPECTION BOOKING RECEIPT",
    105,
    60,
    {
      align: "center"
    }
  );

  /* =========================
     STATUS BADGE
  ========================= */

  doc.setFillColor(22, 163, 74);

  doc.roundedRect(
    145,
    73,
    45,
    10,
    3,
    3,
    "F"
  );

  doc.setFontSize(11);

  doc.setTextColor(255);

  doc.text(
    "CONFIRMED",
    167.5,
    79,
    {
      align: "center"
    }
  );

  /* =========================
     BOOKING INFO
  ========================= */

  doc.setFillColor(255, 255, 255);

  doc.roundedRect(
    15,
    90,
    180,
    38,
    3,
    3,
    "FD"
  );

  doc.setDrawColor(220);
  doc.setLineWidth(0.3);

  doc.line(
    105,
    90,
    105,
    128
  );

  doc.setFontSize(12);

  doc.setTextColor(40);

  doc.text(
    "Booking ID",
    22,
    102
  );

  doc.setFont("helvetica", "bold");

  doc.setTextColor(37, 99, 235);

  doc.text(
    bookingData.bookingId,
    22,
    110
  );

  doc.setFont("helvetica", "normal");

  doc.setTextColor(50);

  doc.text(
    "Booking Date",
    112,
    102
  );

  doc.text(
    new Date().toLocaleDateString(),
    112,
    110
  );

  doc.text(
    "Inspection Charge",
    22,
    120
  );

  doc.setFont("helvetica", "bold");

  doc.setTextColor(22, 163, 74);

  doc.text(
    "FREE",
    22,
    126
  );

  doc.setFont("helvetica", "normal");

  doc.setTextColor(50);

  doc.text(
    "Status",
    112,
    120
  );

  doc.setFont("helvetica", "bold");

  doc.setTextColor(22, 163, 74);

  doc.text(
    "Confirmed",
    112,
    126
  );

  /* =========================
     PROPERTY DETAILS TABLE
     (Part 2 starts here)
  ========================= */
    autoTable(doc, {

    startY: 138,

    head: [["🏠 Property Details", "Value"]],

    body: [

      ["Service", bookingData.service],

      ["Property Type", bookingData.property],

      ["BHK", bookingData.bhk],

      ["Property Status", bookingData.status]

    ],

    theme: "grid",

    styles: {

      fontSize: 11,

      cellPadding: 4,

      lineColor: [225,225,225],

      lineWidth: 0.2

    },

    headStyles: {

      fillColor: [37,99,235],

      textColor: [255,255,255],

      fontStyle: "bold"

    }

  });

  /* =========================
     CUSTOMER DETAILS
  ========================= */

  autoTable(doc, {

    startY: doc.lastAutoTable.finalY + 8,

    head: [["👤 Customer Details", "Value"]],

    body: [

      ["Full Name", bookingData.name],

      ["Phone", bookingData.phone],

      ["Email", bookingData.email],

      ["Alternate Phone", bookingData.alternatePhone || "-"]

    ],

    theme: "grid",

    styles: {

      fontSize: 11,

      cellPadding: 4,

      lineColor: [225,225,225],

      lineWidth: 0.2

    },

    headStyles: {

      fillColor: [37,99,235],

      textColor: [255,255,255],

      fontStyle: "bold"

    }

  });

  /* =========================
     PROPERTY ADDRESS
  ========================= */

  autoTable(doc, {

    startY: doc.lastAutoTable.finalY + 8,

    head: [["📍 Property Address", "Value"]],

    body: [

      ["House / Flat", bookingData.house],

      ["Area / Locality", bookingData.area],

      ["Landmark", bookingData.landmark || "-"],

      ["City", bookingData.city || "-"],

      ["State", bookingData.state || "-"],

      ["Pincode", bookingData.pincode]

    ],

    theme: "grid",

    styles: {

      fontSize: 11,

      cellPadding: 4,

      lineColor: [225,225,225],

      lineWidth: 0.2

    },

    headStyles: {

      fillColor: [37,99,235],

      textColor: [255,255,255],

      fontStyle: "bold"

    }

  });

  /* =========================
     INSPECTION SCHEDULE
     (Part 3 continues...)
  ========================= */
    autoTable(doc, {

    startY: doc.lastAutoTable.finalY + 8,

    head: [["📅 Inspection Schedule", "Value"]],

    body: [

      ["Inspection Date", bookingData.date],

      ["Time Slot", bookingData.time],

      ["Additional Notes", bookingData.notes || "-"]

    ],

    theme: "grid",

    styles: {

      fontSize: 11,

      cellPadding: 4,

      lineColor: [225,225,225],

      lineWidth: 0.2

    },

    headStyles: {

      fillColor: [37,99,235],

      textColor: [255,255,255],

      fontStyle: "bold"

    }

  });

  /* =========================
     THANK YOU BOX
  ========================= */

  let y = doc.lastAutoTable.finalY + 12;

  doc.setFillColor(236,253,245);

  doc.roundedRect(
    15,
    y,
    180,
    28,
    3,
    3,
    "F"
  );

  doc.setFont("helvetica","bold");
  doc.setFontSize(14);
  doc.setTextColor(22,163,74);

  doc.text(
    "Thank You For Choosing HomGo",
    105,
    y + 10,
    {
      align:"center"
    }
  );

  doc.setFont("helvetica","normal");
  doc.setFontSize(10);
  doc.setTextColor(80);

  doc.text(
    "Our inspection expert will contact you shortly.",
    105,
    y + 18,
    {
      align:"center"
    }
  );

  /* =========================
     SUPPORT
  ========================= */

  y += 40;

  doc.setDrawColor(220);

  doc.line(
    15,
    y,
    195,
    y
  );

  doc.setFontSize(10);
  doc.setTextColor(120);

  doc.text(
    "Customer Support : +91 9876543210",
    20,
    y + 8
  );

  doc.text(
    "Email : support@homgo.in",
    20,
    y + 15
  );

  doc.text(
    "Website : www.homgo.in",
    20,
    y + 22
  );

  doc.text(
    "Generated : " + new Date().toLocaleString(),
    195,
    y + 22,
    {
      align:"right"
    }
  );

  /* =========================
     FOOTER
  ========================= */

  doc.setFontSize(9);

  doc.setTextColor(150);

  doc.text(
    "© 2026 HomGo. All Rights Reserved.",
    105,
    290,
    {
      align:"center"
    }
  );

  /* =========================
     SAVE PDF
  ========================= */

  doc.save(
    `HomGo_Receipt_${bookingData.bookingId}.pdf`
  );

};

export default generateReceipt;