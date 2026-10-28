import { Link } from "react-router-dom";

import {
  FaArrowRight,
  FaCheckCircle,
  FaPaintRoller,
  FaShieldAlt,
  FaUsers,
  FaStar,
  FaHome,
  FaTint,
  FaBuilding,
  FaBrush,
  FaTools,
  FaClipboardCheck,
} from "react-icons/fa";

import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";
import Brands from "../Brands/Brands";
import Rev from "../Rev/Rev";
import WaterproofingConfigurator from "../WaterproofingConfigurator/WaterproofingConfigurator";

import "./AboutHomGo.css";


function AboutHomGo() {
  return (
    <div className="about-page">

      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <Navbar />


      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="about-hero">

        <div className="about-hero-overlay"></div>

        <div className="about-hero-content">

          <span>ABOUT HOMGO</span>

          <h1>
            We Don't Just Paint.
            <br />
            <strong>We Transform Homes.</strong>
          </h1>

          <p>
            HomGo makes home painting and protection simple,
            reliable and stress-free — from inspection and
            planning to the final finish.
          </p>

          <div className="about-hero-buttons">

            <Link to="/book-inspection">
              Book Inspection
              <FaArrowRight />
            </Link>

            <a href="tel:7488946520">
              Call 7488946520
            </a>

          </div>

        </div>

      </section>


      {/* =====================================================
          WHO WE ARE
      ===================================================== */}

      <section className="about-intro">

        <div className="about-intro-image">

          <img
            src="https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=1200&q=85"
            alt="Professional home painting"
          />

          <div className="intro-floating-card">

            <FaHome />

            <div>
              <strong>Homes First</strong>
              <span>Quality • Care • Trust</span>
            </div>

          </div>

        </div>


        <div className="about-intro-content">

          <span>WHO WE ARE</span>

          <h2>
            Your Home Deserves
            <br />
            <strong>Better Painting.</strong>
          </h2>

          <p>
            HomGo is a home painting and home protection
            platform created to make the entire process
            easier for homeowners.
          </p>

          <p>
            From choosing the right service to understanding
            the condition of your home and getting the work
            completed, we focus on delivering a smooth and
            professional experience.
          </p>


          <div className="about-check-list">

            <div>
              <FaCheckCircle />
              Professional service
            </div>

            <div>
              <FaCheckCircle />
              Quality-focused work
            </div>

            <div>
              <FaCheckCircle />
              Transparent communication
            </div>

            <div>
              <FaCheckCircle />
              Customer-first approach
            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          STATS
      ===================================================== */}

      <section className="about-stats">

        <div>
          <strong>100%</strong>
          <span>Customer Focused</span>
        </div>

        <div>
          <strong>24/7</strong>
          <span>Enquiry Support</span>
        </div>

        <div>
          <strong>100+</strong>
          <span>Painting Solutions</span>
        </div>

        <div>
          <strong>5★</strong>
          <span>Quality Commitment</span>
        </div>

      </section>


      {/* =====================================================
          WHY HOMGO
      ===================================================== */}

      <section className="why-homgo">

        <div className="about-section-heading">

          <span>WHY HOMGO</span>

          <h2>
            Painting Made
            <strong> Simple.</strong>
          </h2>

          <p>
            We believe getting your home painted or protected
            should not be complicated.
          </p>

        </div>


        <div className="why-grid">

          <div className="why-card">

            <div className="why-icon">
              <FaPaintRoller />
            </div>

            <h3>Professional Painting</h3>

            <p>
              Reliable painting solutions designed around
              your home's requirements.
            </p>

          </div>


          <div className="why-card">

            <div className="why-icon">
              <FaShieldAlt />
            </div>

            <h3>Quality First</h3>

            <p>
              Proper preparation, application and finishing
              for a better and lasting result.
            </p>

          </div>


          <div className="why-card">

            <div className="why-icon">
              <FaUsers />
            </div>

            <h3>Customer First</h3>

            <p>
              Your requirements remain at the centre of
              every project we undertake.
            </p>

          </div>


          <div className="why-card">

            <div className="why-icon">
              <FaStar />
            </div>

            <h3>Better Experience</h3>

            <p>
              From enquiry to completion, we aim to make
              your painting journey smooth.
            </p>

          </div>

        </div>

      </section>


      {/* =====================================================
          SERVICES EXPLORER
      ===================================================== */}

      <section className="about-services">

        <div className="about-section-heading">

          <span>EXPLORE OUR SERVICES</span>

          <h2>
            Solutions For
            <br />
            <strong>Every Home.</strong>
          </h2>

          <p>
            Whether you are refreshing one room or protecting
            your entire home, HomGo has a solution for you.
          </p>

        </div>


        <div className="about-services-grid">

          {/* INTERIOR */}

          <Link
            to="/services"
            className="about-service-card"
          >

            <div className="service-card-image">

              <img
                src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85"
                alt="Interior painting"
              />

              <span className="service-number">
                01
              </span>

            </div>

            <div className="service-card-content">

              <div className="service-icon">
                <FaBrush />
              </div>

              <h3>Interior Painting</h3>

              <p>
                Transform your rooms with clean finishes,
                beautiful colours and professional application.
              </p>

              <span className="service-link">
                Explore Service
                <FaArrowRight />
              </span>

            </div>

          </Link>


          {/* EXTERIOR */}

          <Link
            to="/services"
            className="about-service-card"
          >

            <div className="service-card-image">

              <img
                src="https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=85"
                alt="Exterior painting"
              />

              <span className="service-number">
                02
              </span>

            </div>

            <div className="service-card-content">

              <div className="service-icon">
                <FaBuilding />
              </div>

              <h3>Exterior Painting</h3>

              <p>
                Give your home's exterior a fresh appearance
                while protecting it from weather exposure.
              </p>

              <span className="service-link">
                Explore Service
                <FaArrowRight />
              </span>

            </div>

          </Link>


          {/* WATERPROOFING */}

          <a
            href="#waterproofing"
            className="about-service-card"
          >

            <div className="service-card-image">

              <img
                src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=85"
                alt="Waterproofing"
              />

              <span className="service-number">
                03
              </span>

            </div>

            <div className="service-card-content">

              <div className="service-icon">
                <FaTint />
              </div>

              <h3>Waterproofing</h3>

              <p>
                Protect roofs, terraces, bathrooms, basements
                and walls from moisture and water damage.
              </p>

              <span className="service-link">
                Explore Waterproofing
                <FaArrowRight />
              </span>

            </div>

          </a>


          {/* TEXTURE */}

          <Link
            to="/services"
            className="about-service-card"
          >

            <div className="service-card-image">

              <img
                src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=85"
                alt="Wall texture"
              />

              <span className="service-number">
                04
              </span>

            </div>

            <div className="service-card-content">

              <div className="service-icon">
                <FaTools />
              </div>

              <h3>Wall Texture</h3>

              <p>
                Add personality to your home with modern
                textures and premium decorative finishes.
              </p>

              <span className="service-link">
                Explore Service
                <FaArrowRight />
              </span>

            </div>

          </Link>

        </div>


        <div className="services-all-btn">

          <Link to="/services">
            View All Services
            <FaArrowRight />
          </Link>

        </div>

      </section>


      {/* =====================================================
          WATERPROOFING 3D
      ===================================================== */}

      <section
        className="about-waterproofing-section"
        id="waterproofing"
      >

        <div className="about-section-heading">

          <span>EXPLORE WATERPROOFING</span>

          <h2>
            Protect Every Part
            <br />
            <strong>Of Your Home.</strong>
          </h2>

          <p>
            Select an area of the house to explore the
            waterproofing solution designed for it.
          </p>

        </div>


        <WaterproofingConfigurator />

      </section>


      {/* =====================================================
          BRANDS
      ===================================================== */}

      <section className="about-brands-section">

        <div className="about-section-heading">

          <span>OUR BRANDS</span>

          <h2>
            Trusted Products.
            <br />
            <strong>Better Results.</strong>
          </h2>

          <p>
            We believe great workmanship deserves quality
            products and reliable materials.
          </p>

        </div>


        <Brands />

      </section>


      {/* =====================================================
          OUR APPROACH
      ===================================================== */}

      <section className="about-approach">

        <div className="about-approach-content">

          <span>OUR APPROACH</span>

          <h2>
            From Empty Walls
            <br />
            <strong>To Beautiful Spaces.</strong>
          </h2>

          <p>
            Every home is different. That's why HomGo takes
            the time to understand your requirements before
            recommending the right solution.
          </p>


          <div className="approach-list">

            <div>

              <b>01</b>

              <section>

                <h4>Understand</h4>

                <p>
                  We understand your home, requirements
                  and expectations.
                </p>

              </section>

            </div>


            <div>

              <b>02</b>

              <section>

                <h4>Inspect & Plan</h4>

                <p>
                  We inspect the space and help determine
                  the right approach.
                </p>

              </section>

            </div>


            <div>

              <b>03</b>

              <section>

                <h4>Transform</h4>

                <p>
                  Our team works towards a clean,
                  professional and beautiful finish.
                </p>

              </section>

            </div>

          </div>

        </div>


        <div className="approach-image">

          <img
            src="https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=1200&q=85"
            alt="Beautiful home interior"
          />

        </div>

      </section>


      {/* =====================================================
          INSPECTION PROCESS
      ===================================================== */}

      <section className="inspection-section">

        <div className="about-section-heading">

          <span>HOW HOMGO WORKS</span>

          <h2>
            A Simple Process.
            <br />
            <strong>A Better Experience.</strong>
          </h2>

          <p>
            From the first enquiry to the final handover,
            we keep the process simple and transparent.
          </p>

        </div>


        <div className="inspection-steps">

          <div className="inspection-step">

            <div className="inspection-number">
              01
            </div>

            <div className="inspection-step-icon">
              <FaClipboardCheck />
            </div>

            <h3>Book Inspection</h3>

            <p>
              Tell us about your home and schedule
              a convenient inspection.
            </p>

          </div>


          <div className="inspection-line"></div>


          <div className="inspection-step">

            <div className="inspection-number">
              02
            </div>

            <div className="inspection-step-icon">
              <FaHome />
            </div>

            <h3>Home Assessment</h3>

            <p>
              Our team understands the condition and
              requirements of your property.
            </p>

          </div>


          <div className="inspection-line"></div>


          <div className="inspection-step">

            <div className="inspection-number">
              03
            </div>

            <div className="inspection-step-icon">
              <FaPaintRoller />
            </div>

            <h3>Plan & Execute</h3>

            <p>
              We recommend the right solution and
              execute the work professionally.
            </p>

          </div>


          <div className="inspection-line"></div>


          <div className="inspection-step">

            <div className="inspection-number">
              04
            </div>

            <div className="inspection-step-icon">
              <FaStar />
            </div>

            <h3>Final Finish</h3>

            <p>
              Your project is completed with attention
              to quality and finishing.
            </p>

          </div>

        </div>

      </section>


      {/* =====================================================
          REVIEWS
      ===================================================== */}

      <section className="about-reviews-section">

        <div className="about-section-heading">

          <span>OUR CUSTOMERS</span>

          <h2>
            Homes Speak.
            <br />
            <strong>Customers Tell The Story.</strong>
          </h2>

          <p>
            See what customers have to say about their
            experience with HomGo.
          </p>

        </div>


        <Rev />

      </section>


      {/* =====================================================
          MISSION
      ===================================================== */}

      <section className="mission-section">

        <div className="mission-card">

          <FaHome className="mission-icon" />

          <span>OUR MISSION</span>

          <h2>
            Making Beautiful Homes
            <br />
            <strong>Accessible to Everyone.</strong>
          </h2>

          <p>
            We want to simplify the home painting and
            protection experience and help homeowners
            create spaces they are proud to call home.
          </p>

        </div>

      </section>


      {/* =====================================================
          BOOK INSPECTION CTA
      ===================================================== */}

      <section className="about-final-cta">

        <div className="about-final-cta-content">

          <span>READY TO TRANSFORM YOUR HOME?</span>

          <h2>
            Let's Make Your
            <br />
            <strong>Home Beautiful.</strong>
          </h2>

          <p>
            Start your painting, waterproofing or home
            protection journey with HomGo today.
          </p>


          <div className="final-cta-buttons">

            <Link to="/book-inspection">

              Book Free Inspection

              <FaArrowRight />

            </Link>


            <a href="tel:7488946520">

              Call 7488946520

            </a>

          </div>

        </div>

      </section>


      {/* =====================================================
          FOOTER
      ===================================================== */}

      <Footer />

    </div>
  );
}


export default AboutHomGo;