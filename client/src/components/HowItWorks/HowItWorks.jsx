import {
  FaSearch,
  FaClipboardCheck,
  FaPaintRoller,
  FaHome,
  FaArrowRight,
  FaCheckCircle,
  FaShieldAlt,
  FaClock,
  FaRupeeSign,
  FaPhoneAlt,
  FaStar
} from "react-icons/fa";

import { Link } from "react-router-dom";


import "./HowItWorks.css";

function HowItWorks() {

  const steps = [
    {
      number: "01",
      icon: <FaSearch />,
      title: "Tell Us About Your Home",
      description:
        "Share your painting requirements, property details and approximate area with HomGo.",
      points: [
        "Select your painting service",
        "Enter your property details",
        "Tell us your preferred schedule"
      ]
    },
    {
      number: "02",
      icon: <FaClipboardCheck />,
      title: "Free Home Inspection",
      description:
        "Our professional team visits your property to understand the actual condition of your walls.",
      points: [
        "Wall condition assessment",
        "Area measurement",
        "Surface preparation evaluation"
      ]
    },
    {
      number: "03",
      icon: <FaPaintRoller />,
      title: "Get Your Final Estimate",
      description:
        "Based on the inspection, you receive a transparent estimate with material, labour and service details.",
      points: [
        "Transparent pricing",
        "Paint brand & product options",
        "No hidden charges"
      ]
    },
    {
      number: "04",
      icon: <FaHome />,
      title: "Sit Back. We Paint.",
      description:
        "Once you approve the estimate, our professionals take care of the complete painting process.",
      points: [
        "Professional execution",
        "Quality checks",
        "Clean handover"
      ]
    }
  ];

  const benefits = [
    {
      icon: <FaShieldAlt />,
      title: "Trusted Professionals",
      text: "Skilled painting professionals who focus on quality workmanship."
    },
    {
      icon: <FaRupeeSign />,
      title: "Transparent Pricing",
      text: "Know what you are paying for before the work begins."
    },
    {
      icon: <FaClock />,
      title: "On-Time Service",
      text: "A structured process designed to keep your project on schedule."
    },
    {
      icon: <FaCheckCircle />,
      title: "Quality Assured",
      text: "Every project goes through proper quality and finishing checks."
    }
  ];

  return (
    <div className="how-page">

      {/* =========================================
          HERO
      ========================================= */}

      <section className="how-hero">

        <div className="how-hero-overlay"></div>

        <div className="how-hero-content">

          <span className="how-hero-badge">
            <FaStar />
            SIMPLE. TRANSPARENT. PROFESSIONAL.
          </span>

          <h1>
            Painting Your Home
            <span> Made Simple.</span>
          </h1>

          <p>
            From the first inspection to the final coat,
            HomGo takes care of your painting journey with
            professional service and complete transparency.
          </p>

          <div className="how-hero-actions">

            <Link
              to="/book-inspection"
              className="how-primary-btn"
            >
              Book Free Inspection
              <FaArrowRight />
            </Link>

            <a
              href="#process"
              className="how-secondary-btn"
            >
              Explore Our Process
            </a>

          </div>

          <div className="hero-trust">

            <div>
              <strong>100%</strong>
              <span>Transparent</span>
            </div>

            <div>
              <strong>FREE</strong>
              <span>Inspection</span>
            </div>

            <div>
              <strong>4</strong>
              <span>Simple Steps</span>
            </div>

          </div>

        </div>

      </section>


      {/* =========================================
          INTRO
      ========================================= */}

      <section className="process-intro">

        <div className="section-label">
          HOW HOMGO WORKS
        </div>

        <h2>
          From Empty Walls
          <span> To Beautiful Spaces.</span>
        </h2>

        <p>
          We have designed our painting process to make
          your experience simple, predictable and stress-free.
          You tell us what you need, we take care of the rest.
        </p>

      </section>


      {/* =========================================
          PROCESS
      ========================================= */}

      <section
        className="process-section"
        id="process"
      >

        <div className="process-line"></div>

        {steps.map((step, index) => (

          <div
            className={`process-step ${
              index % 2 === 0 ? "left" : "right"
            }`}
            key={step.number}
          >

            <div className="step-number">
              {step.number}
            </div>

            <div className="step-icon">
              {step.icon}
            </div>

            <div className="step-content">

              <span className="step-label">
                STEP {step.number}
              </span>

              <h3>
                {step.title}
              </h3>

              <p>
                {step.description}
              </p>

              <ul>

                {step.points.map((point) => (

                  <li key={point}>
                    <FaCheckCircle />
                    {point}
                  </li>

                ))}

              </ul>

            </div>

          </div>

        ))}

      </section>


      {/* =========================================
          CUSTOMER JOURNEY
      ========================================= */}

      <section className="journey-section">

        <div className="journey-content">

          <div className="journey-text">

            <span className="section-label">
              YOUR JOURNEY WITH HOMGO
            </span>

            <h2>
              You Relax.
              <span> We Handle The Rest.</span>
            </h2>

            <p>
              Painting a home shouldn't feel complicated.
              HomGo brings inspection, estimation, materials
              and professional execution together in one
              seamless experience.
            </p>

            <div className="journey-points">

              <div>
                <FaCheckCircle />
                <span>Free initial inspection</span>
              </div>

              <div>
                <FaCheckCircle />
                <span>Personalized recommendations</span>
              </div>

              <div>
                <FaCheckCircle />
                <span>Transparent project estimate</span>
              </div>

              <div>
                <FaCheckCircle />
                <span>Professional execution</span>
              </div>

            </div>

          </div>

          <div className="journey-card">

            <div className="journey-card-top">

              <span>Your HomGo Journey</span>

              <span className="journey-status">
                ● Smooth & Simple
              </span>

            </div>

            <div className="journey-progress">

              <div className="journey-progress-line"></div>

              <div className="journey-node completed">
                <FaSearch />
                <span>Requirement</span>
              </div>

              <div className="journey-node completed">
                <FaClipboardCheck />
                <span>Inspection</span>
              </div>

              <div className="journey-node completed">
                <FaRupeeSign />
                <span>Estimate</span>
              </div>

              <div className="journey-node">
                <FaPaintRoller />
                <span>Painting</span>
              </div>

            </div>

            <div className="journey-card-bottom">

              <FaPhoneAlt />

              <div>
                <strong>Need help?</strong>
                <span>
                  Our team is always ready to assist you.
                </span>
              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =========================================
          WHY HOMGO
      ========================================= */}

      <section className="why-process">

        <div className="why-header">

          <span className="section-label">
            WHY CHOOSE HOMGO
          </span>

          <h2>
            A Better Way To
            <span> Paint Your Home.</span>
          </h2>

          <p>
            Everything you need for a smooth painting
            experience, without the usual hassle.
          </p>

        </div>

        <div className="benefits-grid">

          {benefits.map((benefit) => (

            <div
              className="benefit-card"
              key={benefit.title}
            >

              <div className="benefit-icon">
                {benefit.icon}
              </div>

              <h3>
                {benefit.title}
              </h3>

              <p>
                {benefit.text}
              </p>

            </div>

          ))}

        </div>

      </section>


      {/* =========================================
          CTA
      ========================================= */}

      <section className="how-cta">

        <div className="how-cta-content">

          <span className="how-cta-badge">
            READY TO GET STARTED?
          </span>

          <h2>
            Give Your Home
            <span> The Finish It Deserves.</span>
          </h2>

          <p>
            Book a free inspection and let HomGo
            take care of your painting project.
          </p>

          <Link
            to="/book-inspection"
            className="how-cta-btn"
          >
            Book Free Inspection
            <FaArrowRight />
          </Link>

        </div>

      </section>

    </div>
  );
}

export default HowItWorks;