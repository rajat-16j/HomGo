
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

          <Link to="/" className="footer-logo-link">
            <h2 className="footer-logo">
              Hom<span>Go</span>
            </h2>
          </Link>

          <p className="footer-description">
            HomGo is a trusted home painting platform,
            providing premium Interior Painting, Exterior Painting,
            Texture Design and Waterproofing services with verified
            professionals, transparent pricing and guaranteed quality.
          </p>

          {/* SOCIAL MEDIA */}
          <div className="footer-social">

            <a
              href="https://www.instagram.com/homgo.in//"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              title="Instagram"
              className="instagram"
            >
              <FaInstagram />
            </a>

            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              title="Facebook"
              className="facebook"
            >
              <FaFacebookF />
            </a>

            <a
              href="https://x.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              title="X"
              className="twitter"
            >
              <FaXTwitter />
            </a>

            <a
              href="https://www.linkedin.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className="linkedin"
            >
              <FaLinkedinIn />
            </a>

            <a
              href="https://www.youtube.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              title="YouTube"
              className="youtube"
            >
              <FaYoutube />
            </a>

            <a
              href="https://wa.me/917488946520"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              title="WhatsApp"
              className="whatsapp"
            >
              <FaWhatsapp />
            </a>

          </div>
        </div>

        {/* QUICK LINKS */}
        <div className="footer-column">

          <h3>Quick Links</h3>

          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/services">Services</Link></li>
            <li><Link to="/about-homgo">About Us</Link></li>
            <li><Link to="/reviews">Reviews</Link></li>
            <li><Link to="/gallery">Gallery</Link></li>
            <li><Link to="/contact-us">Contact</Link></li>
            <li><Link to="/faqs">FAQs</Link></li>
          </ul>

        </div>

        {/* OUR SERVICES */}
        <div className="footer-column">

          <h3>Our Services</h3>

          <ul>
            <li><Link to="/services">Interior Painting</Link></li>
            <li><Link to="/services">Exterior Painting</Link></li>
            <li><Link to="/services">Texture Painting</Link></li>
            <li><Link to="/services">Wall Putty</Link></li>
            <li><Link to="/services">Waterproofing</Link></li>
            <li><Link to="/services">Wood Coating</Link></li>
            <li><Link to="/services">Metal Painting</Link></li>
            <li><Link to="/services">False Ceiling Painting</Link></li>
          </ul>

        </div>

        {/* CONTACT */}
        <div className="footer-column">

          <h3>Contact Us</h3>

          <div className="footer-contact">

            <p>
              <FaPhoneAlt className="footer-icon" />
              <a href="tel:+917488946520">
                +91 7488946520
              </a>
            </p>

            <p>
              <FaEnvelope className="footer-icon" />
              <a href="mailto:homgo.support@gmail.com">
                homgo.support@gmail.com
              </a>
            </p>

            <p>
              <FaMapMarkerAlt className="footer-icon" />
              Bengaluru, Karnataka, India
            </p>

            <p>Monday - Saturday</p>
            <p>9:00 AM - 7:00 PM</p>

          </div>
        </div>

      </div>

      {/* FOOTER BOTTOM */}
      <div className="footer-bottom">

        <div className="footer-bottom-left">
          © {new Date().getFullYear()} HomGo. All Rights Reserved.
        </div>

        <div className="footer-bottom-right">

          <Link to="/privacy-policy">
            Privacy Policy
          </Link>

          <span>|</span>

          <Link to="/terms-and-conditions">
            Terms &amp; Conditions
          </Link>

        </div>

      </div>

    </footer>
  );
}

export default Footer;
