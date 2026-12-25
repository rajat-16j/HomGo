
import { useNavigate } from "react-router-dom";
import "./ServicePage.css";
import { services } from "../data/servicesData";
import PaintingCard from "../components/Services/PaintingCard";

function ServicePage() {
  const navigate = useNavigate();

  // Navigate to the booking page
  const handleBookInspection = () => {
    navigate("/book-inspection");
  };

  // Navigate to the contact page
  const handleTalkToExpert = () => {
    navigate("/contact-us");
  };

  return (
    <div className="services-page">

      {/* ================= HERO ================= */}

      <section className="services-hero">

        <div className="hero-overlay"></div>

        <div className="hero-content">

          <span className="hero-tag">
            HOMGO PROFESSIONAL PAINTING SERVICES
          </span>

          <h1>
            Transform Your Home
            <br />
            <span>With Premium Painting Solutions</span>
          </h1>

          <p>
            From elegant interiors to durable exteriors, HomGo delivers
            premium painting services using trusted paint brands, skilled
            professionals, transparent pricing, and long-term warranty.
          </p>

          <div className="hero-buttons">

            <button
              type="button"
              className="secondary-btn"
              onClick={handleBookInspection}
            >
              Book Inspection
            </button>

          </div>

          <div className="hero-stats">

            <div className="stat-card">

              <h3>500+</h3>

              <span>
                Homes Painted
              </span>

            </div>

            <div className="stat-card">

              <h3>4.9 ★</h3>

              <span>
                Customer Rating
              </span>

            </div>

            <div className="stat-card">

              <h3>15 Years</h3>

              <span>
                Warranty
              </span>

            </div>

            <div className="stat-card">

              <h3>100%</h3>

              <span>
                Verified Professionals
              </span>

            </div>

          </div>

        </div>

      </section>

      {/* ================= SERVICES ================= */}

      <section className="services-section" data-reveal>

        <div className="section-heading">

          <span>
            OUR SERVICES
          </span>

          <h2>
            Painting Solutions For Every Requirement
          </h2>

          <p>
            Choose from our wide range of professional painting
            solutions designed for homes, apartments,
            offices and commercial spaces.
          </p>

        </div>

        <div className="services-list">

          {services.map((service) => (

            <PaintingCard
              key={service.id}
              service={service}
            />

          ))}

        </div>

      </section>

      {/* ================= CALL SECTION ================= */}

      <section className="service-help" data-reveal>

        <div className="help-content">

          <h2>
            Not Sure Which Service Is Right For You?
          </h2>

          <p>
            Speak with our painting experts and receive
            personalized recommendations based on your
            home, budget and wall condition.
          </p>

        </div>

        <div className="help-buttons">

          <button
            type="button"
            className="secondary-btn"
            onClick={handleTalkToExpert}
          >
            Talk To Expert
          </button>

        </div>

      </section>

      {/* ================= BRANDS ================= */}

      <section className="brands-section" data-reveal>

        <div className="section-heading">

          <span>TRUSTED PAINT BRANDS</span>

          <h2>
            We Use India's Most Trusted Paint Brands
          </h2>

          <p>
            Premium quality paints for beautiful finishes,
            durability and long-lasting protection.
          </p>

        </div>

        <div className="brands-grid">

          <div className="brand-card">
            <img src="/images/asianpaints.png" alt="Asian Paints" />
          </div>

          <div className="brand-card">
            <img src="/images/berger.png" alt="Berger Paints" />
          </div>

          <div className="brand-card">
            <img src="/images/dulux.png" alt="Dulux" />
          </div>

          <div className="brand-card">
            <img src="/images/nerolac.png" alt="Nerolac" />
          </div>

          <div className="brand-card">
            <img src="/images/birla.png" alt="Birla Opus" />
          </div>

          <div className="brand-card">
            <img src="/images/nippon.png" alt="Nippon Paints" />
          </div>

        </div>

      </section>

      {/* ================= WHY CHOOSE ================= */}

      <section className="why-section" data-reveal>

        <div className="section-heading">

          <span>WHY HOMGO</span>

          <h2>
            Why Thousands Of Customers Trust HomGo
          </h2>

          <p>
            We combine skilled professionals, premium materials,
            transparent pricing and excellent customer service.
          </p>

        </div>

        <div className="why-grid">

          <div className="why-card">

            <div className="why-icon">🎨</div>

            <h3>Certified Painters</h3>

            <p>
              Experienced professionals trained for
              premium quality finishes.
            </p>

          </div>

          <div className="why-card">

            <div className="why-icon">🛡️</div>

            <h3>Warranty</h3>

            <p>
              Up to 15 years workmanship and paint
              warranty on selected packages.
            </p>

          </div>

          <div className="why-card">

            <div className="why-icon">💰</div>

            <h3>Transparent Pricing</h3>

            <p>
              No hidden charges. Instant estimate with
              complete price breakup.
            </p>

          </div>

          <div className="why-card">

            <div className="why-icon">🏡</div>

            <h3>Free Site Inspection</h3>

            <p>
              Our experts visit your property and
              provide the most suitable solution.
            </p>

          </div>

        </div>

      </section>

      {/* ================= PROCESS ================= */}

      <section className="process-section" data-reveal>

        <div className="section-heading">

          <span>OUR PROCESS</span>

          <h2>
            Simple 4 Step Painting Process
          </h2>

        </div>

        <div className="process-grid">

          <div className="step">

            <div className="step-number">
              01
            </div>

            <h3>Book Inspection</h3>

            <p>
              Schedule a free inspection with
              our painting expert.
            </p>

          </div>

          <div className="step">

            <div className="step-number">
              02
            </div>

            <h3>Get Estimate</h3>

            <p>
              Receive a transparent quotation
              with package options.
            </p>

          </div>

          <div className="step">

            <div className="step-number">
              03
            </div>

            <h3>Painting Starts</h3>

            <p>
              Skilled painters complete your
              project with premium quality.
            </p>

          </div>

          <div className="step">

            <div className="step-number">
              04
            </div>

            <h3>Final Inspection</h3>

            <p>
              Quality inspection and project
              handover with warranty.
            </p>

          </div>

        </div>

      </section>

      {/* ================= TESTIMONIALS ================= */}

      <section className="testimonial-section" data-reveal>

        <div className="section-heading">

          <span>TESTIMONIALS</span>

          <h2>
            What Our Customers Say
          </h2>

        </div>

        <div className="testimonial-grid">

          <div className="testimonial-card">

            <h4>⭐⭐⭐⭐⭐</h4>

            <p>
              Excellent painting service.
              Professional team and premium finish.
            </p>

            <h5>Rohit Kumar</h5>

          </div>

          <div className="testimonial-card">

            <h4>⭐⭐⭐⭐⭐</h4>

            <p>
              Very transparent pricing and
              timely completion.
            </p>

            <h5>Anjali Singh</h5>

          </div>

          <div className="testimonial-card">

            <h4>⭐⭐⭐⭐⭐</h4>

            <p>
              The finish exceeded our expectations.
              Highly recommended.
            </p>

            <h5>Vivek Sharma</h5>

          </div>

        </div>

      </section>

      {/* ================= FAQ ================= */}

      <section className="faq-section" data-reveal>

        <div className="section-heading">

          <span>FAQs</span>

          <h2>
            Frequently Asked Questions
          </h2>

        </div>

        <div className="faq-container">

          <div className="faq-item">

            <h3>
              How is the estimate calculated?
            </h3>

            <p>
              Estimates are calculated based on
              area, selected package, paint brand,
              wall condition and optional services.
            </p>

          </div>

          <div className="faq-item">

            <h3>
              Is the inspection free?
            </h3>

            <p>
              Yes, HomGo provides a completely
              free site inspection.
            </p>

          </div>

          <div className="faq-item">

            <h3>
              Which paint brands do you use?
            </h3>

            <p>
              Asian Paints, Berger, Dulux,
              Nerolac and other premium brands.
            </p>

          </div>

        </div>

      </section>

      {/* ================= CTA ================= */}

      <section className="bottom-cta" data-reveal>

        <h2>
          Ready To Transform Your Home?
        </h2>

        <p>
          Book a free inspection today and receive
          a personalized painting estimate.
        </p>

        <div className="cta-buttons">

          <button
            type="button"
            className="secondary-btn"
            onClick={handleBookInspection}
          >
            Book Inspection
          </button>

        </div>

      </section>

    </div>
  );
}

export default ServicePage;
