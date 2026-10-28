
import "./Hero.css";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function Hero() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    service: "",
    requirement: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setMessage("");
    setMessageType("");

    try {
      const response = await fetch(`${API_URL}/enquiries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to submit your enquiry. Please try again."
        );
      }

      setMessage(
        data.message ||
          "Thank you! Your enquiry has been submitted. Our team will contact you shortly."
      );
      setMessageType("success");

      setFormData({
        name: "",
        phone: "",
        email: "",
        service: "",
        requirement: "",
      });
    } catch (error) {
      setMessage(
        error.message ||
          "Unable to connect to the server. Please try again later."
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
              className="primary-btn"
              onClick={() => navigate("/book-inspection")}
            >
              Book Service
            </button>

            <button
              className="secondary-btn"
              onClick={() => navigate("/services")}
            >
              Explore Services
            </button>
          </div>
        </div>

        <div className="hero-right">
          <div className="inspection-card">
            <h2>Enquiry Now</h2>

            <p>
              Have questions or need a quotation?
              Fill out the form and our team
              will contact you shortly.
            </p>

            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Full Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                minLength={3}
                maxLength={100}
                required
              />

              <input
                type="tel"
                placeholder="Phone Number"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                pattern="[6-9][0-9]{9}"
                title="Enter a valid 10-digit Indian mobile number"
                maxLength={10}
                required
              />

              <input
                type="email"
                placeholder="Email Address"
                name="email"
                value={formData.email}
                onChange={handleChange}
              />

              <select
                name="service"
                value={formData.service}
                onChange={handleChange}
                required
              >
                <option value="">Select Your Requirement</option>
                <option value="Interior Painting">Interior Painting</option>
                <option value="Exterior Painting">Exterior Painting</option>
                <option value="Texture Painting">Texture Painting</option>
                <option value="Waterproofing">Waterproofing</option>
                <option value="Wall Putty & POP">Wall Putty &amp; POP</option>
                <option value="Wood & Metal Coating">
                  Wood &amp; Metal Coating
                </option>
                <option value="False Ceiling Painting">
                  False Ceiling Painting
                </option>
              </select>

              <textarea
                rows="4"
                placeholder="Write your enquiry or requirement..."
                name="requirement"
                value={formData.requirement}
                onChange={handleChange}
                maxLength={3000}
              />

              <button
                type="submit"
                className="inspection-btn"
                disabled={loading}
              >
                {loading ? "Submitting..." : "Submit Enquiry"}
              </button>

              {message && (
                <p
                  role="status"
                  aria-live="polite"
                  className={`enquiry-message ${messageType}`}
                >
                  {message}
                </p>
              )}
            </form>

            <div className="trust-points">
              <span>✔ Quick Response</span>
              <span>✔ Free Consultation</span>
              <span>✔ Transparent Pricing</span>
              <span>✔ Trusted Professionals</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
