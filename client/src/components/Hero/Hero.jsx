import "./Hero.css";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

function Hero() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    service: "",
    requirement: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log(formData);

    alert("Thank you! Your enquiry has been submitted. Our team will contact you shortly.");
  };

  return (
    <section className="hero">
      {/* Background Video */}

      <video autoPlay muted loop playsInline className="hero-video">
        <source
          src="/videos/hero-background.mp4"
          type="video/mp4"
        />
      </video>

      <div className="hero-overlay"></div>

      <div className="hero-container">

        {/* LEFT */}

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

            <button className="primary-btn">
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

        {/* RIGHT */}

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
                required
              />

              <input
                type="tel"
                placeholder="Phone Number"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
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
                <option value="">
                  Select Your Requirement
                </option>

                <option>
                  Interior Painting
                </option>

                <option>
                  Exterior Painting
                </option>

                <option>
                  Texture Painting
                </option>

                <option>
                  Waterproofing
                </option>

                <option>
                  Wall Putty & POP
                </option>

                <option>
                  Wood & Metal Coating
                </option>

                <option>
                  False Ceiling Painting
                </option>

              </select>

              <textarea
                rows="4"
                placeholder="Write your enquiry or requirement..."
                name="requirement"
                value={formData.requirement}
                onChange={handleChange}
              ></textarea>

              <button
                type="submit"
                className="inspection-btn"
              >
                Submit Enquiry
              </button>

            </form>

            <div className="quick-contact">

              <a
                href="tel:+917488946520"
                className="call-btn"
              >
                📞 Call Now
              </a>

              <a
                href="https://wa.me/919999999999"
                target="_blank"
                rel="noreferrer"
                className="whatsapp-btn"
              >
                💬 WhatsApp
              </a>

            </div>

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