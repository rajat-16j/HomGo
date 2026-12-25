
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaClock,
  FaWhatsapp,
  FaPaperPlane,
  FaCheckCircle,
  FaHeadset,
  FaHome,
  FaPaintRoller,
  FaCalendarAlt,
  FaChevronDown,
  FaArrowRight,
} from "react-icons/fa";

import "./ContactUs.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function ContactUs() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    service: "",
    property: "",
    date: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch(`${API_URL}/enquiries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          service: formData.service,
          property: formData.property,
          date: formData.date || null,
          requirement: formData.message.trim(),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to submit your enquiry."
        );
      }

      setSubmitted(true);

      setFormData({
        name: "",
        phone: "",
        email: "",
        service: "",
        property: "",
        date: "",
        message: "",
      });
    } catch (error) {
      console.error("Enquiry submission error:", error);
      setSubmitError(
        error.message || "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="contact-page">

      {/* HERO */}

      <section className="contact-hero">
        <div className="contact-hero-overlay"></div>

        <div className="contact-hero-content">
          <span className="contact-badge">
            <FaHeadset /> WE'RE HERE TO HELP
          </span>

          <h1>
            Let's Talk About Your
            <span> Dream Home</span>
          </h1>

          <p>
            Have a question about painting, pricing, services or your
            upcoming project? Our team is ready to help you.
          </p>

          <div className="hero-contact-buttons">
            <a href="tel:7488946520" className="hero-call-btn">
              <FaPhoneAlt />
              Call 7488946520
            </a>

            <a
              href="https://wa.me/917488946520"
              target="_blank"
              rel="noreferrer"
              className="hero-whatsapp-btn"
            >
              <FaWhatsapp />
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>

      {/* CONTACT CARDS */}

      <section className="contact-info-section">
        <div className="contact-info-header">
          <span>CONTACT HOMGO</span>
          <h2>We'd Love To Hear From You</h2>
          <p>
            Choose the easiest way to reach us. Our team will get back
            to you as soon as possible.
          </p>
        </div>

        <div className="contact-info-grid">
          <a href="tel:7488946520" className="contact-info-card">
            <div className="contact-icon">
              <FaPhoneAlt />
            </div>
            <div>
              <span>CALL US</span>
              <h3>7488946520</h3>
              <p>Speak directly with our team</p>
            </div>
            <FaArrowRight className="info-arrow" />
          </a>

          <a
            href="mailto:hello@homgo.in"
            className="contact-info-card"
          >
            <div className="contact-icon">
              <FaEnvelope />
            </div>
            <div>
              <span>EMAIL US</span>
              <h3>hello@homgo.in</h3>
              <p>Send us your requirements</p>
            </div>
            <FaArrowRight className="info-arrow" />
          </a>

          <a
            href="https://wa.me/917488946520"
            target="_blank"
            rel="noreferrer"
            className="contact-info-card"
          >
            <div className="contact-icon whatsapp-icon">
              <FaWhatsapp />
            </div>
            <div>
              <span>WHATSAPP</span>
              <h3>Chat With Us</h3>
              <p>Quick response from our team</p>
            </div>
            <FaArrowRight className="info-arrow" />
          </a>

          <div className="contact-info-card">
            <div className="contact-icon">
              <FaClock />
            </div>
            <div>
              <span>WORKING HOURS</span>
              <h3>9:00 AM – 8:00 PM</h3>
              <p>Monday – Sunday</p>
            </div>
            <FaCheckCircle className="info-check" />
          </div>
        </div>
      </section>

      {/* MAIN CONTACT AREA */}

      <section className="contact-main-section">
        <div className="contact-main-container">

          <div className="contact-left">
            <span className="section-label">GET IN TOUCH</span>

            <h2>
              Tell Us What
              <span> You Need</span>
            </h2>

            <p className="contact-description">
              Whether you are planning a complete home makeover,
              refreshing a single room or simply want an estimate,
              tell us about your project and our experts will guide you.
            </p>

            <div className="contact-features">
              <div className="contact-feature">
                <div className="feature-icon">
                  <FaHome />
                </div>
                <div>
                  <h4>Home Painting</h4>
                  <p>
                    Interior and exterior painting solutions
                    for every type of home.
                  </p>
                </div>
              </div>

              <div className="contact-feature">
                <div className="feature-icon">
                  <FaPaintRoller />
                </div>
                <div>
                  <h4>Professional Painters</h4>
                  <p>
                    Skilled professionals with quality-focused
                    workmanship.
                  </p>
                </div>
              </div>

              <div className="contact-feature">
                <div className="feature-icon">
                  <FaCalendarAlt />
                </div>
                <div>
                  <h4>Free Inspection</h4>
                  <p>
                    Book an inspection and get the right
                    recommendation for your home.
                  </p>
                </div>
              </div>
            </div>

            <div className="support-box">
              <div className="support-icon">
                <FaHeadset />
              </div>
              <div>
                <span>NEED QUICK HELP?</span>
                <h3>Talk to a HomGo Expert</h3>
                <p>
                  Call us directly and we'll help you
                  understand the next steps.
                </p>
                <a href="tel:7488946520">
                  <FaPhoneAlt />
                  7488946520
                </a>
              </div>
            </div>
          </div>

          {/* ENQUIRY FORM */}

          <div className="contact-form-card">
            <div className="form-header">
              <span>PROJECT ENQUIRY</span>
              <h2>Send Us a Message</h2>
              <p>
                Fill in your details and our team will contact you.
              </p>
            </div>

            {submitted ? (
              <div className="success-message">
                <div className="success-icon">
                  <FaCheckCircle />
                </div>
                <h3>Thank You!</h3>
                <p>
                  Your enquiry has been received successfully.
                  Our team will contact you shortly.
                </p>
                <a href="tel:7488946520">
                  <FaPhoneAlt />
                  Need immediate help? Call us
                </a>
                <button
                  type="button"
                  className="contact-submit-btn"
                  onClick={() => setSubmitted(false)}
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>

                <div className="form-row">
                  <div className="form-group">
                    <label>
                      Full Name <span>*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      placeholder="Enter your name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      Phone Number <span>*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Enter phone number"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>
                      Service Required <span>*</span>
                    </label>
                    <div className="select-wrapper">
                      <select
                        name="service"
                        value={formData.service}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select service</option>
                        <option value="Interior Painting">
                          Interior Painting
                        </option>
                        <option value="Exterior Painting">
                          Exterior Painting
                        </option>
                        <option value="Full Home Painting">
                          Full Home Painting
                        </option>
                        <option value="Room Painting">
                          Room Painting
                        </option>
                        <option value="Texture Painting">
                          Texture Painting
                        </option>
                        <option value="Waterproofing">
                          Waterproofing
                        </option>
                        <option value="Other">
                          Other
                        </option>
                      </select>
                      <FaChevronDown />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Property Type</label>
                    <div className="select-wrapper">
                      <select
                        name="property"
                        value={formData.property}
                        onChange={handleChange}
                      >
                        <option value="">Select property</option>
                        <option value="Apartment">
                          Apartment / Flat
                        </option>
                        <option value="Independent House">
                          Independent House
                        </option>
                        <option value="Villa">Villa</option>
                        <option value="Office">Office</option>
                        <option value="Shop">
                          Shop / Commercial
                        </option>
                      </select>
                      <FaChevronDown />
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label>Preferred Visit Date</label>
                  <div className="input-icon-wrapper">
                    <FaCalendarAlt />
                    <input
                      type="date"
                      name="date"
                      min={new Date().toISOString().split("T")[0]}
                      value={formData.date}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Tell Us About Your Project</label>
                  <textarea
                    name="message"
                    rows="5"
                    placeholder="Example: I want to paint my 3BHK apartment..."
                    value={formData.message}
                    onChange={handleChange}
                  ></textarea>
                </div>

                {submitError && (
                  <p className="form-error" role="alert">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  className="contact-submit-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Submitting..." : "Send Enquiry"}
                  {!isSubmitting && <FaPaperPlane />}
                </button>

                <p className="form-note">
                  <FaCheckCircle />
                  Your information is safe with us.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* LOCATION */}

      <section className="location-section">
        <div className="location-container">
          <div className="location-content">
            <span className="section-label">FIND US</span>

            <h2>
              Let's Connect
              <span> With HomGo</span>
            </h2>

            <p>
              Our team is available to answer your questions,
              understand your requirements and help you plan
              your painting project.
            </p>

            <div className="location-details">
              <div className="location-detail">
                <div><FaMapMarkerAlt /></div>
                <span>
                  Service Area
                  <strong>
                    Available across selected locations
                  </strong>
                </span>
              </div>

              <div className="location-detail">
                <div><FaPhoneAlt /></div>
                <span>
                  Phone
                  <strong>7488946520</strong>
                </span>
              </div>

              <div className="location-detail">
                <div><FaEnvelope /></div>
                <span>
                  Email
                  <strong>hello@homgo.in</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="map-placeholder">
            <div className="map-content">
              <div className="map-pin">
                <FaMapMarkerAlt />
              </div>
              <h3>HomGo Service Area</h3>
              <p>Professional home painting services</p>
              <a href="tel:7488946520">
                Contact Our Team
                <FaArrowRight />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}

      <section className="faq-section">
        <div className="faq-header">
          <span className="section-label">FAQ</span>
          <h2>
            Frequently Asked
            <span> Questions</span>
          </h2>
          <p>
            Here are some common questions customers ask us.
          </p>
        </div>

        <div className="faq-grid">
          <details>
            <summary>
              How can I get a painting estimate?
              <span>+</span>
            </summary>
            <p>
              Submit the enquiry form or contact our team.
              We will understand your requirement and guide you.
            </p>
          </details>

          <details>
            <summary>
              Do you provide a free inspection?
              <span>+</span>
            </summary>
            <p>
              Yes. You can request an inspection to discuss
              your painting requirements.
            </p>
          </details>

          <details>
            <summary>
              What type of painting services do you provide?
              <span>+</span>
            </summary>
            <p>
              We provide interior painting, exterior painting,
              texture painting, waterproofing and other solutions.
            </p>
          </details>

          <details>
            <summary>
              How quickly will someone contact me?
              <span>+</span>
            </summary>
            <p>
              Our team will review your enquiry and contact you
              as soon as possible.
            </p>
          </details>

          <details>
            <summary>
              Can I contact HomGo on WhatsApp?
              <span>+</span>
            </summary>
            <p>
              Yes. You can WhatsApp us on 7488946520.
            </p>
          </details>

          <details>
            <summary>
              Can I book an inspection directly?
              <span>+</span>
            </summary>
            <p>
              Yes. Use the Book Inspection option on our website.
            </p>
          </details>
        </div>
      </section>

      {/* FINAL CTA */}

      <section className="contact-final-cta">
        <div className="cta-content">
          <span>READY TO GET STARTED?</span>
          <h2>
            Give Your Home
            <br />
            A Fresh New Look
          </h2>
          <p>
            Talk to HomGo today and take the first step
            towards a beautifully painted home.
          </p>

          <div className="cta-buttons">
            <Link
              to="/book-inspection"
              className="cta-book-btn"
            >
              Book Free Inspection
              <FaArrowRight />
            </Link>

            <a
              href="tel:7488946520"
              className="cta-call-btn"
            >
              <FaPhoneAlt />
              7488946520
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}

export default ContactUs;
