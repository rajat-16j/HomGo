
import { useEffect, useMemo, useState } from "react";
import {
  FaPlus,
  FaTrash,
  FaFileInvoiceDollar,
  FaEye,
  FaDownload,
  FaWhatsapp,
  FaTimes,
  FaSave,
} from "react-icons/fa";

import { jsPDF } from "jspdf";

import API_URL from "../../config/api";
import "./Quotations.css";

const emptyItem = () => ({
  description: "",
  putty: "",
  primer: "",
  topCoat: "",
  quantity: 1,
  unit: "sq.ft",
  rate: 0,
});

const defaultTerms = [
  "This quotation is valid until the mentioned validity date.",
  "Any additional work will be charged separately.",
  "Work will commence after confirmation and advance payment.",
  "Final measurements will be verified before execution.",
];

const getToken = () =>
  localStorage.getItem("adminToken") ||
  sessionStorage.getItem("adminToken");

const currency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const Quotations = () => {
  const [quotations, setQuotations] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [selectedQuotation, setSelectedQuotation] = useState(null);

  const [form, setForm] = useState({
    bookingId: "",
    contractorName: "",
    items: [emptyItem()],
    discount: 0,
    taxRate: 18,
    validUntil: "",
    remarks: "",
    termsAndConditions: [...defaultTerms],
    paymentSchedule: [
      {
        title: "Advance Payment",
        percentage: 40,
        amount: 0,
      },
      {
        title: "Final Payment",
        percentage: 60,
        amount: 0,
      },
    ],
  });

  const selectedBooking = useMemo(
    () =>
      bookings.find(
        (booking) => booking._id === form.bookingId
      ),
    [bookings, form.bookingId]
  );

  const subtotal = useMemo(
    () =>
      form.items.reduce(
        (sum, item) =>
          sum +
          (Number(item.quantity) || 0) *
            (Number(item.rate) || 0),
        0
      ),
    [form.items]
  );

  const safeDiscount = Math.min(
    Math.max(Number(form.discount) || 0, 0),
    subtotal
  );

  const taxableAmount = subtotal - safeDiscount;

  const taxAmount =
    taxableAmount * (Number(form.taxRate) || 0) / 100;

  const totalAmount = taxableAmount + taxAmount;

  // ==========================================
  // AUTH HEADERS
  // ==========================================

  const headers = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${getToken()}`,
  });

  // ==========================================
  // FETCH BOOKINGS AND QUOTATIONS
  // ==========================================

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      const [bookingResponse, quotationResponse] =
        await Promise.all([
          fetch(`${API_URL}/bookings`, {
            headers: headers(),
          }),
          fetch(`${API_URL}/quotations`, {
            headers: headers(),
          }),
        ]);

      const bookingData = await bookingResponse.json();
      const quotationData = await quotationResponse.json();

      if (!bookingResponse.ok) {
        throw new Error(
          bookingData.message || "Failed to fetch bookings"
        );
      }

      if (!quotationResponse.ok) {
        throw new Error(
          quotationData.message || "Failed to fetch quotations"
        );
      }

      setBookings(bookingData.bookings || []);
      setQuotations(quotationData.quotations || []);
    } catch (err) {
      setError(err.message || "Unable to load data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ==========================================
  // FORM HANDLERS
  // ==========================================

  const openCreateForm = () => {
    setForm({
      bookingId: "",
      contractorName: "",
      items: [emptyItem()],
      discount: 0,
      taxRate: 18,
      validUntil: "",
      remarks: "",
      termsAndConditions: [...defaultTerms],
      paymentSchedule: [
        {
          title: "Advance Payment",
          percentage: 40,
          amount: 0,
        },
        {
          title: "Final Payment",
          percentage: 60,
          amount: 0,
        },
      ],
    });

    setSelectedQuotation(null);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const updateItem = (index, field, value) => {
    setForm((previous) => ({
      ...previous,
      items: previous.items.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      ),
    }));
  };

  const addItem = () => {
    setForm((previous) => ({
      ...previous,
      items: [...previous.items, emptyItem()],
    }));
  };

  const removeItem = (index) => {
    setForm((previous) => ({
      ...previous,
      items:
        previous.items.length === 1
          ? previous.items
          : previous.items.filter(
              (_, itemIndex) => itemIndex !== index
            ),
    }));
  };

  const updatePayment = (index, field, value) => {
    setForm((previous) => ({
      ...previous,
      paymentSchedule: previous.paymentSchedule.map(
        (payment, paymentIndex) =>
          paymentIndex === index
            ? { ...payment, [field]: value }
            : payment
      ),
    }));
  };

  const updateTerm = (index, value) => {
    setForm((previous) => ({
      ...previous,
      termsAndConditions:
        previous.termsAndConditions.map((term, termIndex) =>
          termIndex === index ? value : term
        ),
    }));
  };

  // ==========================================
  // CREATE QUOTATION
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.bookingId) {
      setError("Please select a booking.");
      return;
    }

    if (
      form.items.some(
        (item) =>
          !item.description.trim() ||
          Number(item.quantity) <= 0 ||
          Number(item.rate) < 0
      )
    ) {
      setError("Please enter valid quotation items.");
      return;
    }

    const paymentTotal = form.paymentSchedule.reduce(
      (sum, payment) =>
        sum + Number(payment.percentage || 0),
      0
    );

    if (
      form.paymentSchedule.length > 0 &&
      paymentTotal !== 100
    ) {
      setError("Payment milestones must total 100%.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...form,
        contractorName: form.contractorName.trim(),
        discount: Number(form.discount),
        taxRate: Number(form.taxRate),
        items: form.items.map((item) => ({
          ...item,
          quantity: Number(item.quantity),
          rate: Number(item.rate),
        })),
        paymentSchedule: form.paymentSchedule.map(
          (payment) => ({
            ...payment,
            percentage: Number(payment.percentage),
            amount:
              totalAmount *
              Number(payment.percentage || 0) /
              100,
          })
        ),
      };

      const response = await fetch(
        `${API_URL}/quotations`,
        {
          method: "POST",
          headers: headers(),
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Quotation creation failed."
        );
      }

      setSuccess("Quotation created successfully.");
      setShowForm(false);

      await fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // UPDATE STATUS
  // ==========================================

  const updateStatus = async (id, status) => {
    try {
      const response = await fetch(
        `${API_URL}/quotations/${id}/status`,
        {
          method: "PATCH",
          headers: headers(),
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Status update failed."
        );
      }

      await fetchData();
      setSuccess("Quotation status updated.");
    } catch (err) {
      setError(err.message);
    }
  };

  // ==========================================
  // DELETE QUOTATION
  // ==========================================

  const deleteQuotation = async (id) => {
    if (!window.confirm("Delete this quotation?")) return;

    try {
      const response = await fetch(
        `${API_URL}/quotations/${id}`,
        {
          method: "DELETE",
          headers: headers(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Delete failed."
        );
      }

      await fetchData();
      setSuccess("Quotation deleted successfully.");
    } catch (err) {
      setError(err.message);
    }
  };

  // ==========================================
  // PRINT / SAVE AS PDF
  // ==========================================

  const handlePrint = (quotation) => {
    setSelectedQuotation(quotation);

    setTimeout(() => {
      window.requestAnimationFrame(() => window.print());
    }, 500);
  };

  // ==========================================
  // WHATSAPP SHARING
  // ==========================================

  const shareWhatsApp = async (quotation) => {
    const phone = String(quotation.customer?.phone || "").replace(/\D/g, "");

    try {
      // Render the same three visible quotation pages into a single PDF file.
      // html2canvas is loaded on demand to keep the normal page bundle smaller.
      setSelectedQuotation(quotation);

      await new Promise((resolve) => setTimeout(resolve, 650));

      const { default: html2canvas } = await import("html2canvas");
      const pages = Array.from(
        document.querySelectorAll(".quotation-preview-overlay .quotation-paper-page")
      );

      if (pages.length !== 3) {
        throw new Error("The three-page quotation preview is not ready. Please try again.");
      }

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      for (let index = 0; index < pages.length; index += 1) {
        const canvas = await html2canvas(pages[index], {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          logging: false,
          windowWidth: pages[index].scrollWidth,
          windowHeight: pages[index].scrollHeight,
        });

        const imageData = canvas.toDataURL("image/jpeg", 0.94);

        if (index > 0) pdf.addPage("a4", "portrait");

        pdf.addImage(imageData, "JPEG", 0, 0, 210, 297, undefined, "FAST");
      }

      const safeNumber = String(quotation.quotationNumber || "HomGo")
        .replace(/[^a-zA-Z0-9_-]/g, "_");
      const fileName = `HomGo_Quotation_${safeNumber}.pdf`;
      const pdfBlob = pdf.output("blob");
      const pdfFile = new File([pdfBlob], fileName, {
        type: "application/pdf",
      });

      // Supported mobile browsers can open the native share sheet and attach
      // the actual PDF file directly to WhatsApp.
      if (
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [pdfFile] })
      ) {
        await navigator.share({
          files: [pdfFile],
          title: `HomGo Quotation ${quotation.quotationNumber}`,
        });
        return;
      }

      // Desktop browsers generally cannot pass a file directly to WhatsApp.
      // Download the PDF first, then open the customer's WhatsApp chat so the
      // admin can attach the downloaded PDF using WhatsApp's paperclip button.
      pdf.save(fileName);

      if (phone) {
        window.open(
          `https://wa.me/${phone}`,
          "_blank",
          "noopener,noreferrer"
        );
      }

      setError(
        "The PDF has been downloaded. WhatsApp Web does not allow this browser to attach a local PDF automatically. In the opened chat, click Attach → Document and select the downloaded HomGo quotation PDF."
      );
    } catch (err) {
      if (err?.name === "AbortError") return;
      console.error("Quotation PDF sharing failed:", err);
      setError(err.message || "Unable to prepare the quotation PDF for sharing.");
    }
  };

  // ==========================================
  // STATUS CLASS
  // ==========================================

  const statusClass = (status) =>
    `quotation-status ${String(status || "Draft").toLowerCase()}`;

  // ==========================================
  // PAGE UI
  // ==========================================

  return (
    <div className="quotations-page">
      <div className="quotations-header">
        <div>
          <h1>Quotations</h1>
          <p>
            Create, manage and share customer quotations.
          </p>
        </div>

        <button
          className="quotation-primary-btn"
          onClick={openCreateForm}
        >
          <FaPlus /> Create Quotation
        </button>
      </div>

      {error && (
        <div className="quotation-alert error">
          {error}
          <button onClick={() => setError("")}>
            <FaTimes />
          </button>
        </div>
      )}

      {success && (
        <div className="quotation-alert success">
          {success}
          <button onClick={() => setSuccess("")}>
            <FaTimes />
          </button>
        </div>
      )}

      <div className="quotation-stats">
        <div className="quotation-stat-card">
          <span>Total Quotations</span>
          <strong>{quotations.length}</strong>
        </div>

        <div className="quotation-stat-card">
          <span>Draft</span>
          <strong>
            {quotations.filter((q) => q.status === "Draft").length}
          </strong>
        </div>

        <div className="quotation-stat-card">
          <span>Sent</span>
          <strong>
            {quotations.filter((q) => q.status === "Sent").length}
          </strong>
        </div>

        <div className="quotation-stat-card">
          <span>Accepted</span>
          <strong>
            {quotations.filter((q) => q.status === "Accepted").length}
          </strong>
        </div>
      </div>

      <div className="quotation-table-card">
        <div className="quotation-table-heading">
          <h2>
            <FaFileInvoiceDollar /> All Quotations
          </h2>
          <button
            className="quotation-refresh-btn"
            onClick={fetchData}
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="quotation-empty">Loading quotations...</p>
        ) : quotations.length === 0 ? (
          <div className="quotation-empty">
            <FaFileInvoiceDollar />
            <h3>No quotations created yet</h3>
            <p>
              Select a customer booking to create your first
              quotation.
            </p>
          </div>
        ) : (
          <div className="quotation-table-wrapper">
            <table className="quotation-table">
              <thead>
                <tr>
                  <th>Quotation No.</th>
                  <th>Customer</th>
                  <th>Booking ID</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {quotations.map((quotation) => (
                  <tr key={quotation._id}>
                    <td>
                      <strong>
                        {quotation.quotationNumber}
                      </strong>
                    </td>

                    <td>
                      <strong>
                        {quotation.customer?.name}
                      </strong>
                      <small>
                        {quotation.customer?.phone}
                      </small>
                    </td>

                    <td>
                      {quotation.bookingId?.bookingId ||
                        "Booking linked"}
                    </td>

                    <td className="quotation-amount">
                      {currency(quotation.totalAmount)}
                    </td>

                    <td>
                      <span className={statusClass(quotation.status)}>
                        {quotation.status}
                      </span>
                    </td>

                    <td>
                      {new Date(
                        quotation.createdAt
                      ).toLocaleDateString("en-IN")}
                    </td>

                    <td>
                      <div className="quotation-actions">
                        <button
                          title="Preview / PDF"
                          onClick={() => handlePrint(quotation)}
                        >
                          <FaEye />
                        </button>

                        <button
                          title="Share on WhatsApp"
                          onClick={() => shareWhatsApp(quotation)}
                        >
                          <FaWhatsapp />
                        </button>

                        <select
                          value={quotation.status}
                          onChange={(e) =>
                            updateStatus(
                              quotation._id,
                              e.target.value
                            )
                          }
                          aria-label="Quotation status"
                        >
                          <option value="Draft">Draft</option>
                          <option value="Sent">Sent</option>
                          <option value="Accepted">Accepted</option>
                          <option value="Rejected">Rejected</option>
                        </select>

                        <button
                          className="quotation-delete"
                          title="Delete"
                          onClick={() =>
                            deleteQuotation(quotation._id)
                          }
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ======================================
          CREATE QUOTATION FORM
      ====================================== */}

      {showForm && (
        <div className="quotation-modal-overlay">
          <div className="quotation-modal">
            <div className="quotation-modal-header">
              <div>
                <h2>Create New Quotation</h2>
                <p>
                  Prepare a professional HomGo quotation.
                </p>
              </div>

              <button onClick={() => setShowForm(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <section className="quotation-form-section">
                <h3>1. Select Customer Booking</h3>

                <label>Select Booking *</label>

                <select
                  value={form.bookingId}
                  onChange={(e) =>
                    setForm((previous) => ({
                      ...previous,
                      bookingId: e.target.value,
                    }))
                  }
                  required
                >
                  <option value="">Choose a booking</option>

                  {bookings.map((booking) => (
                    <option
                      key={booking._id}
                      value={booking._id}
                    >
                      {booking.bookingId} — {booking.name} (
                      {booking.phone})
                    </option>
                  ))}
                </select>

                {selectedBooking && (
                  <div className="quotation-customer-preview">
                    <strong>{selectedBooking.name}</strong>
                    <span>{selectedBooking.phone}</span>
                    <span>{selectedBooking.email}</span>
                    <span>
                      {selectedBooking.house},{" "}
                      {selectedBooking.area},{" "}
                      {selectedBooking.city}
                    </span>
                    <span>
                      Service: {selectedBooking.service}
                    </span>
                  </div>
                )}

                <div className="quotation-field quotation-contractor-field">
                  <label>Contractor's Name</label>
                  <input
                    type="text"
                    value={form.contractorName}
                    onChange={(e) =>
                      setForm((previous) => ({
                        ...previous,
                        contractorName: e.target.value,
                      }))
                    }
                    placeholder="Enter contractor's full name"
                    required
                  />
                  <small>This name will appear on the quotation.</small>
                </div>
              </section>

              <section className="quotation-form-section">
                <div className="quotation-section-heading">
                  <h3>2. Quotation Items</h3>

                  <button
                    type="button"
                    className="quotation-add-btn"
                    onClick={addItem}
                  >
                    <FaPlus /> Add Item
                  </button>
                </div>

                <p className="quotation-form-hint">
                  Enter the putty, primer and top coat product / coat details separately for each surface.
                  These details will appear in the corresponding columns of the quotation PDF.
                </p>

                <div className="quotation-items">
                  {form.items.map((item, index) => (
                    <div
                      className="quotation-item-row"
                      key={index}
                    >
                      <div className="quotation-field description">
                        <label>Surface / Description</label>
                        <input
                          value={item.description}
                          onChange={(e) =>
                            updateItem(
                              index,
                              "description",
                              e.target.value
                            )
                          }
                          placeholder="Interior painting"
                          required
                        />
                      </div>

                      <div className="quotation-field">
                        <label>Putty Details</label>
                        <input
                          value={item.putty || ""}
                          onChange={(e) =>
                            updateItem(index, "putty", e.target.value)
                          }
                          placeholder="e.g. Wall putty / 2 coats"
                        />
                      </div>

                      <div className="quotation-field">
                        <label>Primer Details</label>
                        <input
                          value={item.primer || ""}
                          onChange={(e) =>
                            updateItem(index, "primer", e.target.value)
                          }
                          placeholder="e.g. Interior primer"
                        />
                      </div>

                      <div className="quotation-field">
                        <label>Top Coat Details</label>
                        <input
                          value={item.topCoat || ""}
                          onChange={(e) =>
                            updateItem(index, "topCoat", e.target.value)
                          }
                          placeholder="e.g. 2 coats of emulsion"
                        />
                      </div>

                      <div className="quotation-field">
                        <label>Quantity</label>
                        <input
                          type="number"
                          min="0.01"
                          step="any"
                          value={item.quantity}
                          onChange={(e) =>
                            updateItem(
                              index,
                              "quantity",
                              e.target.value
                            )
                          }
                          required
                        />
                      </div>

                      <div className="quotation-field">
                        <label>Unit</label>
                        <select
                          value={item.unit}
                          onChange={(e) =>
                            updateItem(
                              index,
                              "unit",
                              e.target.value
                            )
                          }
                        >
                          <option value="sq.ft">sq.ft</option>
                          <option value="sq.m">sq.m</option>
                          <option value="piece">Piece</option>
                          <option value="job">Job</option>
                          <option value="day">Day</option>
                        </select>
                      </div>

                      <div className="quotation-field">
                        <label>Rate (₹)</label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={item.rate}
                          onChange={(e) =>
                            updateItem(
                              index,
                              "rate",
                              e.target.value
                            )
                          }
                          required
                        />
                      </div>

                      <div className="quotation-field">
                        <label>Amount</label>
                        <strong>
                          {currency(
                            Number(item.quantity) *
                              Number(item.rate)
                          )}
                        </strong>
                      </div>

                      <button
                        type="button"
                        className="quotation-remove-item"
                        onClick={() => removeItem(index)}
                        title="Remove item"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              <section className="quotation-form-section">
                <h3>3. Discount and Tax</h3>

                <div className="quotation-two-columns">
                  <div className="quotation-field">
                    <label>Discount (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={form.discount}
                      onChange={(e) =>
                        setForm((previous) => ({
                          ...previous,
                          discount: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div className="quotation-field">
                    <label>GST / Tax (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={form.taxRate}
                      onChange={(e) =>
                        setForm((previous) => ({
                          ...previous,
                          taxRate: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="quotation-calculation">
                  <div>
                    <span>Subtotal</span>
                    <strong>{currency(subtotal)}</strong>
                  </div>

                  <div>
                    <span>Discount</span>
                    <strong>- {currency(safeDiscount)}</strong>
                  </div>

                  <div>
                    <span>Taxable Amount</span>
                    <strong>{currency(taxableAmount)}</strong>
                  </div>

                  <div>
                    <span>Tax Amount</span>
                    <strong>{currency(taxAmount)}</strong>
                  </div>

                  <div className="quotation-grand-total">
                    <span>Grand Total</span>
                    <strong>{currency(totalAmount)}</strong>
                  </div>
                </div>
              </section>

              <section className="quotation-form-section">
                <h3>4. Payment Schedule</h3>

                {form.paymentSchedule.map((payment, index) => (
                  <div
                    className="quotation-payment-row"
                    key={index}
                  >
                    <input
                      value={payment.title}
                      onChange={(e) =>
                        updatePayment(
                          index,
                          "title",
                          e.target.value
                        )
                      }
                      placeholder="Payment milestone"
                    />

                    <div>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={payment.percentage}
                        onChange={(e) =>
                          updatePayment(
                            index,
                            "percentage",
                            e.target.value
                          )
                        }
                      />
                      <span>%</span>
                    </div>

                    <strong>
                      {currency(
                        totalAmount *
                          Number(payment.percentage || 0) /
                          100
                      )}
                    </strong>

                    <button
                      type="button"
                      onClick={() =>
                        setForm((previous) => ({
                          ...previous,
                          paymentSchedule:
                            previous.paymentSchedule.filter(
                              (_, i) => i !== index
                            ),
                        }))
                      }
                    >
                      <FaTrash />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  className="quotation-add-btn"
                  onClick={() =>
                    setForm((previous) => ({
                      ...previous,
                      paymentSchedule: [
                        ...previous.paymentSchedule,
                        {
                          title: "",
                          percentage: 0,
                          amount: 0,
                        },
                      ],
                    }))
                  }
                >
                  <FaPlus /> Add Milestone
                </button>
              </section>

              <section className="quotation-form-section">
                <h3>5. Validity and Terms</h3>

                <div className="quotation-field">
                  <label>Quotation Valid Until</label>
                  <input
                    type="date"
                    value={form.validUntil}
                    onChange={(e) =>
                      setForm((previous) => ({
                        ...previous,
                        validUntil: e.target.value,
                      }))
                    }
                  />
                </div>

                <label>Terms and Conditions</label>

                {form.termsAndConditions.map((term, index) => (
                  <div
                    className="quotation-term-row"
                    key={index}
                  >
                    <input
                      value={term}
                      onChange={(e) =>
                        updateTerm(index, e.target.value)
                      }
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setForm((previous) => ({
                          ...previous,
                          termsAndConditions:
                            previous.termsAndConditions.filter(
                              (_, i) => i !== index
                            ),
                        }))
                      }
                    >
                      <FaTrash />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  className="quotation-add-btn"
                  onClick={() =>
                    setForm((previous) => ({
                      ...previous,
                      termsAndConditions: [
                        ...previous.termsAndConditions,
                        "",
                      ],
                    }))
                  }
                >
                  <FaPlus /> Add Term
                </button>

                <label>Remarks</label>
                <textarea
                  rows="3"
                  value={form.remarks}
                  onChange={(e) =>
                    setForm((previous) => ({
                      ...previous,
                      remarks: e.target.value,
                    }))
                  }
                  placeholder="Additional notes for the customer..."
                />
              </section>

              <div className="quotation-form-footer">
                <button
                  type="button"
                  className="quotation-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="quotation-primary-btn"
                  disabled={saving}
                >
                  <FaSave />
                  {saving ? "Saving..." : "Save Quotation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================
          HOMGO PRINTABLE QUOTATION
          Four-page A4 layout based on the supplied reference
      ====================================== */}

      {selectedQuotation && (
        <div className="quotation-preview-overlay">
          <div className="quotation-preview-toolbar">
            <div>
              <strong>Quotation Preview</strong>
              <span>{selectedQuotation.quotationNumber}</span>
            </div>
            <div className="quotation-preview-actions">
              <button
                type="button"
                className="quotation-print-close"
                onClick={() => setSelectedQuotation(null)}
              >
                <FaTimes /> Close
              </button>
              <button
                type="button"
                className="quotation-print-download"
                onClick={() => window.print()}
              >
                <FaDownload /> Download / Save PDF
              </button>
            </div>
          </div>

          {(() => {
            const q = selectedQuotation;
            const booking = q.bookingId || {};
            const customer = q.customer || {};
            const address =
              customer.address ||
              [booking.house, booking.area, booking.city, booking.state, booking.pincode]
                .filter(Boolean)
                .join(", ") ||
              "—";
            const contractor =
              q.contractorName ||
              booking.assignedPainter?.name ||
              booking.painter?.name ||
              booking.contractorName ||
              "HomGo Authorized Contractor";
            const leadId = booking.bookingId || booking._id || "—";
            const quotationDate = q.createdAt
              ? new Date(q.createdAt).toLocaleDateString("en-IN")
              : new Date().toLocaleDateString("en-IN");
            const validUntil = q.validUntil
              ? new Date(q.validUntil).toLocaleDateString("en-IN")
              : "As discussed";
            const terms = q.termsAndConditions?.length
              ? q.termsAndConditions
              : defaultTerms;

            const longTerms = [
              "The customer agrees and accepts the following terms and conditions in availing the painting services from HomGo and/or its authorized service contractor.",
              "Any work which is out of scope of this quotation shall not be covered by this quotation. The contractor shall work out the modalities of executing such additional work with the customer separately against extra charges. Additional work may include waterproofing, POP, crack filling, scaffolding for interior works, or upgradation to a superior grade of paint.",
              "Only genuine products of the brands and specifications mentioned in the accepted quotation shall be used at the site.",
              "The contractor will not be responsible for performance issues caused by construction defects, seepage, leakage, cracks, normal wear and tear, algae and fungal growth, damage caused by materials other than those used by the contractor, acts of nature, accidents, negligence, misuse or abuse. The customer must retain the original quotation for future correspondence.",
              "Once the shade and painting system chosen and approved by the customer has been prepared or procured, any request for change in shade may incur additional cost, which shall be borne by the customer. Shades shown in shade cards and tools are indicative and may vary when applied on the substrate.",
              "The customer is requested to make the site exclusively available for the painting contractor while the painting job is in process and until completion. Other carpentry, masonry, civil or fitting work should not disrupt the painting work. Costs or defects caused by such disruption may be charged to the customer. HomGo or the contractor shall not be responsible for delays attributable to the customer or other agencies engaged by the customer.",
              "Unreasonable delays, changes, demands, misbehaviour or non-payment of dues may lead to suspension or termination of the work. Any pending work or refund will be dealt with in accordance with the accepted service agreement and applicable law.",
              "Work related to rectification of substrate undulations using masonry or POP work is outside the scope of the painting job unless specifically included in this quotation.",
              "HomGo or the contractor shall not be responsible for poor finish if the customer insists on using a particular category of paint contrary to the contractor's recommendation, where the limitation has been explained to the customer.",
              "HomGo coordinates the service between the customer and the service contractor. The specific service obligations, workmanship and execution responsibilities of the contractor shall be as set out in the accepted quotation and service agreement.",
              "The contractor shall not be construed as an employee or agent of any paint manufacturer solely by reason of using that manufacturer's products.",
              "Neither HomGo nor the contractor shall be liable for indirect or consequential loss to the extent permitted by applicable law. Nothing in these terms excludes liability that cannot legally be excluded.",
              "Product warranties, if any, shall be subject to the terms and conditions of the relevant manufacturer or contractor warranty supplied to the customer.",
              "The customer is requested to take due care of cash, valuables, breakables and documents while painting is in progress. Responsibility for loss or damage shall be determined under the accepted service agreement and applicable law.",
              "The contractor shall take reasonable care to avoid accidental or unintentional damage to furniture, fixtures, paintings, glass, utensils and other belongings."
            ];

            const moistureRows = [
              ["0–5", "Regular Treatment", "Regular surface preparation and painting process.", "Use products as per specified guidelines mentioned in the product datasheet."],
              ["6–10", "Dampstop Duo Treatment", "Waterproof Putty + Dampstop Duo", "Use products as per specified guidelines mentioned in the product datasheet."],
              ["11–25", "Dampstop Advanced Treatment", "Dampstop Advanced + Waterproof Putty + Dampstop Duo", "Apply treatment on plastered wall after removing existing putty/POP completely."],
              [">25 (Without Rising Dampness)", "Dampstop Advanced / Wall Shield 2K Treatment", "Dampstop Advanced or Wall Shield 2K + Waterproof Putty + Dampstop Duo", "Check concealed pipeline leakage, interior/exterior wall and roof cracks or seepage before application."],
              [">25 (With Rising Dampness)", "Rising Dampstop Treatment", "Rising Dampstop + Dampstop Advanced or Wall Shield 2K + Waterproof Putty + Dampstop Duo", "Consult a plumber to check concealed pipeline leakage and sources of dampness before application."]
            ];

            return (
              <div className="quotation-print-document">
                {/* PAGE 1 — ESTIMATE AND COST BREAKDOWN */}
                <section className="quotation-paper quotation-paper-page">
                  <header className="quotation-document-header">
                    <div className="quotation-brand-lockup">
                      <div className="quotation-logo-frame">
                        <img
                          src="/images/logo.png"
                          alt="HomGo"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                            event.currentTarget.parentElement.classList.add("logo-fallback");
                          }}
                        />
                        <span className="quotation-logo-fallback">Hom<span>Go</span></span>
                      </div>
                      <div className="quotation-company-details">
                        <strong>HomGo</strong>
                        <span>Bengaluru, India</span>
                        <span>7488946520</span>
                        <span>support@homgo.in</span>
                      </div>
                    </div>
                    <div className="quotation-document-heading">
                      <span>HOMGO • PAINTING & INTERIOR SOLUTIONS</span>
                      <h1>Painting Quotation</h1>
                      <strong>{q.quotationNumber}</strong>
                    </div>
                  </header>

                  <div className="quotation-meta-grid">
                    <div><b>Estimate No.</b><span>{q.quotationNumber}</span></div>
                    <div><b>Estimate Date</b><span>{quotationDate}</span></div>
                    <div><b>Customer's Name</b><span>{customer.name || "—"}</span></div>
                    <div><b>Lead ID</b><span>{leadId}</span></div>
                    <div><b>Phone Number</b><span>{customer.phone || "—"}</span></div>
                    <div><b>Contractor's Name</b><span>{contractor}</span></div>
                    <div className="quotation-meta-wide"><b>Customer's Address</b><span>{address}</span></div>
                  </div>

                  <div className="quotation-letter">
                    <p>Dear Sir/Madam,</p>
                    <p>
                      Thank you very much for allowing us the opportunity to share an estimate
                      for the painting work. We are pleased to submit the following quotation.
                      Please feel free to get in touch with HomGo at 7488946520 or
                      support@homgo.in for any clarification regarding this estimate.
                    </p>
                  </div>

                  <table className="quotation-reference-table">
                    <thead>
                      <tr>
                        <th rowSpan="2">S. No.</th>
                        <th rowSpan="2">Surface Name</th>
                        <th rowSpan="2">Putty</th>
                        <th rowSpan="2">Primer</th>
                        <th rowSpan="2">Top Coat</th>
                        <th>Area</th>
                        <th>Rate</th>
                        <th rowSpan="2">Amount (Rs.)</th>
                      </tr>
                      <tr><th>(Sq.Ft)</th><th>(Rs./Sq.Ft.)</th></tr>
                    </thead>
                    <tbody>
                      {(q.items || []).map((item, index) => (
                        <tr key={item._id || index}>
                          <td>{index + 1}</td>
                          <td>{item.description || "—"}</td>
                          <td>{item.putty || "—"}</td>
                          <td>{item.primer || "—"}</td>
                          <td>{item.topCoat || item.topcoat || "—"}</td>
                          <td>{item.quantity} {item.unit || ""}</td>
                          <td>{currency(item.rate)}</td>
                          <td>{currency(item.amount ?? Number(item.quantity) * Number(item.rate))}</td>
                        </tr>
                      ))}
                      {(!q.items || q.items.length === 0) && (
                        <tr><td colSpan="8">No quotation items available.</td></tr>
                      )}
                    </tbody>
                  </table>

                  <div className="quotation-reference-totals">
                    <div><span>Total Amount:</span><b>{currency(q.subtotal)}</b></div>
                    <div><span>Additional + Other Charges:</span><b>{currency(q.additionalCharges || 0)}</b></div>
                    <div><span>Discount Amount:</span><b>{currency(q.discount)}</b></div>
                    <div><span>GST / Tax ({q.taxRate || 0}%):</span><b>{currency(q.taxAmount)}</b></div>
                    <div className="quotation-final-amount"><span>Final Amount:</span><b>{currency(q.totalAmount)}</b></div>
                  </div>

                  <div className="quotation-payment-note">
                    <h3>Payments</h3>
                    <p>Payment for the painting job has to be made ONLY to HomGo or its authorized nominee.</p>
                    {(q.paymentSchedule || []).map((payment, index) => (
                      <div key={payment._id || index}>
                        <span>{payment.title} ({payment.percentage}%)</span>
                        <b>{currency(payment.amount)}</b>
                      </div>
                    ))}
                  </div>

                  <div className="quotation-signatures">
                    <div>Contractor's Signature</div>
                    <div>Customer's Signature</div>
                  </div>
                  <footer className="quotation-paper-footer">
                    <span>HomGo • Bengaluru, India</span>
                    <span>7488946520 • support@homgo.in</span>
                    <span>Page 1 of 3</span>
                  </footer>
                </section>

                {/* PAGE 2 — TERMS, DISCLAIMER AND MOISTURE GUIDANCE */}
                <section className="quotation-paper quotation-paper-page">
                  <div className="quotation-page-topline">
                    <div className="quotation-small-brand">
                      <img src="/images/logo.png" alt="HomGo" />
                      <span>HomGo</span>
                    </div>
                    <span>PAINTING QUOTATION • {q.quotationNumber}</span>
                  </div>

                  <h2 className="quotation-section-title">Terms &amp; Conditions</h2>
                  <div className="quotation-legal-copy">
                    <p>
                      This estimate is provided by HomGo and/or its authorized service contractor
                      and is an approximation and indication of the charges involved in rendering
                      painting services at the work site. This estimation is not binding on either
                      party until accepted in writing.
                    </p>
                    <p>
                      The service contractor will be responsible only for defects arising out of
                      poor workmanship. The contractor will not be responsible for performance
                      issues caused by construction defects, seepage, leakage, cracks, normal wear
                      and tear, algae and fungal growth, damage caused by materials not supplied or
                      used by the contractor, acts of nature, accidents, negligence or misuse.
                    </p>
                  </div>

                  <h2 className="quotation-section-title">Disclaimer</h2>
                  <div className="quotation-legal-copy">
                    <p>
                      Provision of painting services is subject to a contract between the customer
                      and HomGo and/or the authorized contractor. The scope, execution and
                      workmanship obligations shall be governed by the accepted quotation and
                      applicable service agreement.
                    </p>
                  </div>

                  <h2 className="quotation-section-title quotation-moisture-title">
                    Advanced Waterproofing Solution Based on Moisture Meter Reading
                  </h2>
                  <table className="quotation-moisture-table">
                    <thead>
                      <tr>
                        <th>MM Reading</th>
                        <th>Treatment Type</th>
                        <th>Prescribed Products for Interior Walls</th>
                        <th>Precautions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {moistureRows.map((row, index) => (
                        <tr key={index}>
                          {row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <p className="quotation-important-note">
                    <b>Important:</b> If the moisture meter reading indicates a continuous water
                    source, identify and rectify the source before applying waterproofing products.
                    Always follow the relevant product datasheet and qualified site assessment.
                  </p>

                  <div className="quotation-signatures">
                    <div>Contractor's Signature</div>
                    <div>Customer's Signature</div>
                  </div>
                  <footer className="quotation-paper-footer">
                    <span>HomGo • Bengaluru, India</span>
                    <span>7488946520 • support@homgo.in</span>
                    <span>Page 2 of 3</span>
                  </footer>
                </section>

                {/* PAGE 4 — FULL TERMS AND CUSTOMER ACCEPTANCE */}
                <section className="quotation-paper quotation-paper-page quotation-last-page">
                  <div className="quotation-page-topline">
                    <div className="quotation-small-brand">
                      <img src="/images/logo.png" alt="HomGo" />
                      <span>HomGo</span>
                    </div>
                    <span>PAINTING QUOTATION • {q.quotationNumber}</span>
                  </div>

                  <h2 className="quotation-section-title">Terms &amp; Conditions</h2>
                  <ol className="quotation-full-terms">
                    {longTerms.map((term, index) => <li key={index}>{term}</li>)}
                  </ol>

                  {terms.length > 0 && (
                    <div className="quotation-custom-terms">
                      <h3>Additional Quotation Terms</h3>
                      <ol>
                        {terms.map((term, index) => term?.trim() && <li key={index}>{term}</li>)}
                      </ol>
                    </div>
                  )}

                  <div className="quotation-acceptance">
                    <div>
                      <b>For HomGo / Authorized Contractor</b>
                      <span>Authorized Signature</span>
                    </div>
                    <div>
                      <b>Customer Acceptance</b>
                      <span>Customer Signature</span>
                      <p>I have read, understood and accept the terms &amp; conditions printed above.</p>
                    </div>
                  </div>

                  <div className="quotation-company-contact">
                    <div>
                      <strong>Thank you for choosing HomGo.</strong>
                      <span>Bengaluru, India</span>
                      <span>7488946520</span>
                      <span>support@homgo.in</span>
                    </div>
                    <div className="quotation-contact-logo">
                      <img src="/images/logo.png" alt="HomGo logo" />
                    </div>
                  </div>

                  <footer className="quotation-paper-footer">
                    <span>HomGo • Bengaluru, India</span>
                    <span>7488946520 • support@homgo.in</span>
                    <span>Page 3 of 3</span>
                  </footer>
                </section>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};

export default Quotations;
