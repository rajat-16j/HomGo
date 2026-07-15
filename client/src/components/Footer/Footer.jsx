import "./Footer.css";
import { Link } from "react-router-dom";

import {
  FaInstagram,
  FaFacebookF,
  FaLinkedinIn,
  FaYoutube,
  FaWhatsapp,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt
} from "react-icons/fa";

import { FaXTwitter } from "react-icons/fa6";

function Footer() {
  return (
    <footer className="footer">

      {/* TOP SECTION */}

      <div className="footer-container">

        {/* COMPANY */}

        <div className="footer-column company">

          <h2 className="footer-logo">
            Hom<span>Go</span>
          </h2>

          <p className="footer-description">

            HomGo is India's trusted home painting platform,
            providing premium Interior Painting, Exterior Painting,
            Texture Design and Waterproofing services with verified
            professionals, transparent pricing and guaranteed quality.

          </p>

          <div className="footer-social">

            <a href="#">
              <FaInstagram />
            </a>

            <a href="#">
              <FaFacebookF />
            </a>

            <a href="#">
              <FaXTwitter />
            </a>

            <a href="#">
              <FaLinkedinIn />
            </a>

            <a href="#">
              <FaYoutube />
            </a>

            <a href="#">
              <FaWhatsapp />
            </a>

          </div>

        </div>

        {/* QUICK LINKS */}

        <div className="footer-column">

          <h3>Quick Links</h3>

          <ul>

            <li>
              <Link to="/">Home</Link>
            </li>

            <li>
              <Link to="/services">Services</Link>
            </li>

            <li>
              <a href="#about">About Us</a>
            </li>

            <li>
              <a href="#reviews">Reviews</a>
            </li>

            <li>
              <a href="#gallery">Gallery</a>
            </li>

            <li>
              <a href="#contact">Contact</a>
            </li>

            <li>
              <a href="#faq">FAQs</a>
            </li>

          </ul>

        </div>

        {/* SERVICES */}

        <div className="footer-column">

          <h3>Our Services</h3>

          <ul>

            <li>Interior Painting</li>

            <li>Exterior Painting</li>

            <li>Texture Painting</li>

            <li>Wall Putty</li>

            <li>Waterproofing</li>

            <li>Wood Coating</li>

            <li>Metal Painting</li>

            <li>False Ceiling Painting</li>

          </ul>

        </div>
                {/* CONTACT */}

        <div className="footer-column">

          <h3>Contact Us</h3>

          <div className="footer-contact">

            <p>
              <FaPhoneAlt className="footer-icon" />
              +91 6203426913
            </p>

            <p>
              <FaEnvelope className="footer-icon" />
              homgo@gmail.com
            </p>

            <p>
              <FaMapMarkerAlt className="footer-icon" />
              Bengaluru, Karnatka, India
            </p>

            <p>
              Monday - Saturday
            </p>

            <p>
              9:00 AM - 7:00 PM
            </p>

          </div>

        </div>

      </div>

      {/* NEWSLETTER */}

      <div className="footer-newsletter">

        <h3>Subscribe to Our Newsletter</h3>

        <p>

          Get the latest offers, painting tips and exclusive discounts
          directly in your inbox.

        </p>

        <div className="newsletter-box">

          <input
            type="email"
            placeholder="Enter your email address"
          />

          <button>
            Subscribe
          </button>

        </div>

      </div>

      {/* FOOTER BOTTOM */}

      <div className="footer-bottom">

        <div className="footer-bottom-left">

          © {new Date().getFullYear()} HomGo. All Rights Reserved.

        </div>

        <div className="footer-bottom-center">

          Made with ❤️ in India

        </div>

        <div className="footer-bottom-right">

          <a href="#">Privacy Policy</a>

          <span>|</span>

          <a href="#">Terms & Conditions</a>

          <span>|</span>

          <a href="#">Refund Policy</a>

        </div>

      </div>

    </footer>
  );
}

export default Footer;