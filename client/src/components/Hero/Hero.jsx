
import "./Hero.css";
import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import API_URL from "../../config/api";

function Hero() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    pincode: "",
    email: "",
    language: "",
    termsAccepted: false,
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (!formData.termsAccepted) {
      setMessage("Please accept the Terms and Conditions.");
      setMessageType("error");
      return;
    }

    setLoading(true);
    setMessage("");
    setMessageType("");

    try {
      const response = await fetch(`${API_URL}/enquiries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          pincode: formData.pincode.trim(),
          email: formData.email.trim(),
          language: formData.language,
          termsAccepted: formData.termsAccepted,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to submit your enquiry. Please try again."
        );
      }

      setMessage(
        data.message ||
          "Thank you! Your enquiry has been submitted successfully."
      );
      setMessageType("success");

      setFormData({
        name: "",
        phone: "",
        pincode: "",
        email: "",
        language: "",
        termsAccepted: false,
      });
    } catch (error) {
      setMessage(
        error.message || "Unable to connect to the server. Please try again."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="hero">
      <video autoPlay muted loop playsInline className="hero-video">
        <source src="/videos/hero-background.mp4" type="video/mp4" />
      </video>

      <div className="hero-overlay"></div>

      <div className="hero-container">
        <div className="hero-left">
          <h1>
            Home Services
            <span>Reimagined</span>
          </h1>

          <p>
            Professional painters, premium finishes,
            transparent pricing and guaranteed quality.
            Get your dream home painted by verified
            experts with genuine paint products.
          </p>

          <div className="hero-buttons">
            <button
              type="button"
              className="primary-btn"
              onClick={() => navigate("/book-inspection")}
            >
              Book Service
            </button>

            <button
              type="button"
              className="secondary-btn"
              onClick={() => navigate("/services")}
            >
              Explore Services
            </button>
          </div>
        </div>

        <div className="hero-right">
          <div className="inspection-card">
            <form onSubmit={handleSubmit} className="hero-enquiry-form">

              {/* ENQUIRY TOP BANNER */}
              <div className="enquiry-banner">
                Let Our Experts Reimagine It
              </div>

              {/* NAME */}
              <input
                type="text"
                placeholder="Enter Your Name *"
                name="name"
                value={formData.name}
                onChange={handleChange}
                minLength={3}
                maxLength={100}
                required
              />

              {/* PHONE */}
              <input
                type="tel"
                placeholder="Enter Your Phone Number *"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                pattern="[6-9][0-9]{9}"
                title="Enter a valid 10-digit Indian mobile number"
                maxLength={10}
                inputMode="numeric"
                required
              />

              {/* PINCODE */}
              <input
                type="text"
                placeholder="Enter Your Pincode *"
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
                pattern="[0-9]{6}"
                title="Enter a valid 6-digit pincode"
                maxLength={6}
                inputMode="numeric"
                required
              />

              {/* EMAIL */}
              <input
                type="email"
                placeholder="Enter Your Email Address *"
                name="email"
                value={formData.email}
                onChange={handleChange}
                maxLength={150}
                required
              />

              {/* LANGUAGE */}
              <select
                name="language"
                value={formData.language}
                onChange={handleChange}
                required
              >
                <option value="">Select Your Language *</option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Bengali">Bengali</option>
                <option value="Kannada">Kannada</option>
                <option value="Tamil">Tamil</option>
                <option value="Telugu">Telugu</option>
                <option value="Marathi">Marathi</option>
                <option value="Other">Other</option>
              </select>

              {/* TERMS AND CONDITIONS */}
              <label className="hero-terms">
                <input
                  type="checkbox"
                  name="termsAccepted"
                  checked={formData.termsAccepted}
                  onChange={handleChange}
                  required
                />

                <span>
                  I Agree To All{" "}
                  <Link to="/terms-and-conditions">
                    Terms &amp; Conditions
                  </Link>
                  <span className="required-star">*</span>
                </span>
              </label>

              {/* SUCCESS OR ERROR MESSAGE */}
              {message && (
                <p
                  role="status"
                  aria-live="polite"
                  className={`enquiry-message ${messageType}`}
                >
                  {message}
                </p>
              )}

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                className="inspection-btn"
                disabled={loading}
              >
                {loading ? "Submitting..." : "Submit"}
              </button>

              <p className="enquiry-privacy">
                Your information is safe and secure with us.
              </p>

            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
