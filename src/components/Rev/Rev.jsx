
import { useState } from "react";
import { Link } from "react-router-dom";
import { FaStar, FaQuoteLeft } from "react-icons/fa";

import "./Rev.css";

function Rev() {
  const [reviews, setReviews] = useState([
    {
      name: "Aarav Sharma",
      location: "Bengaluru",
      rating: 5,
      service: "Interior Painting",
      text: "The team did an excellent job. The finishing was clean, professional and exactly what we wanted.",
      createdAt: Date.now() - 3000,
    },
    {
      name: "Priya Mehta",
      location: "Bengaluru",
      rating: 5,
      service: "Full Home Painting",
      text: "Very smooth experience from inspection to completion. The painters were punctual and professional.",
      createdAt: Date.now() - 2000,
    },
    {
      name: "Rahul Verma",
      location: "Bengaluru",
      rating: 4,
      service: "Exterior Painting",
      text: "Good quality work and proper attention to detail. The final result made a huge difference to our home.",
      createdAt: Date.now() - 1000,
    },
  ]);

  const [form, setForm] = useState({
    name: "",
    location: "",
    service: "",
    rating: 5,
    text: "",
  });

  // SHOW ONLY LATEST 3 REVIEWS WITH 4 OR 5 STARS

  const displayedReviews = [...reviews]
    .filter((review) => Number(review.rating) >= 4)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 3);

  // HANDLE FORM INPUTS

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // SUBMIT REVIEW

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.text.trim() ||
      !form.service
    ) {
      alert("Please fill all required fields.");
      return;
    }

    const newReview = {
      name: form.name.trim(),
      location: form.location.trim(),
      service: form.service,
      rating: Number(form.rating),
      text: form.text.trim(),
      createdAt: Date.now(),
    };

    setReviews((previousReviews) => [
      newReview,
      ...previousReviews,
    ]);

    setForm({
      name: "",
      location: "",
      service: "",
      rating: 5,
      text: "",
    });

    alert("Thank you for sharing your review!");
  };

  return (
    <div className="reviews-page">

      {/* ================= HEADER ================= */}

      <section className="reviews-hero">
        <div className="hero-content">

          <span className="hero-tag">
            HOMGO CUSTOMER EXPERIENCE
          </span>

          <h1>
            Real Homes.
            <span> Real Experiences.</span>
          </h1>

          <p>
            See what homeowners have to say about their painting
            experience with HomGo.
          </p>

          <div className="rating-summary">

            <div className="rating-number">4.9</div>

            <div>
              <div className="stars">
                <FaStar />
                <FaStar />
                <FaStar />
                <FaStar />
                <FaStar />
              </div>

              <p>Based on 250+ customer reviews</p>
            </div>

          </div>
        </div>
      </section>

      {/* ================= REVIEWS ================= */}

      <section className="reviews-section">

        <div className="section-heading">

          <span>WHAT OUR CUSTOMERS SAY</span>

          <h2>Trusted by homeowners</h2>

          <p>
            From colour selection to the final coat, our customers
            share their honest HomGo experience.
          </p>

        </div>

        <div className="reviews-grid">

          {displayedReviews.length > 0 ? (
            displayedReviews.map((review, index) => (

              <div
                className="review-card"
                key={review.createdAt + "-" + index}
              >

                <FaQuoteLeft className="quote-icon" />

                <div className="review-stars">
                  {[...Array(review.rating)].map((_, i) => (
                    <FaStar key={i} />
                  ))}
                </div>

                <p className="review-text">
                  "{review.text}"
                </p>

                <div className="review-service">
                  {review.service}
                </div>

                <div className="review-author">

                  <div className="author-avatar">
                    {review.name.charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <h4>{review.name}</h4>
                    <span>{review.location || "HomGo Customer"}</span>
                  </div>

                </div>

              </div>

            ))
          ) : (
            <div className="no-reviews">
              <h3>No reviews available yet.</h3>
              <p>
                Be the first to share your HomGo experience!
              </p>
            </div>
          )}

        </div>
      </section>

      {/* ================= ADD REVIEW ================= */}

      <section className="add-review-section">

        <div className="add-review-container">

          <div className="add-review-info">

            <span className="section-label">
              YOUR EXPERIENCE MATTERS
            </span>

            <h2>
              Had your home
              <span> painted by HomGo?</span>
            </h2>

            <p>
              Tell us about your experience. Your feedback helps us
              improve our service and helps other homeowners make
              confident decisions.
            </p>

            <div className="review-benefits">

              <div>
                <strong>01</strong>
                <span>Share your experience</span>
              </div>

              <div>
                <strong>02</strong>
                <span>Rate our painting service</span>
              </div>

              <div>
                <strong>03</strong>
                <span>Help other homeowners</span>
              </div>

            </div>

          </div>

          {/* REVIEW FORM */}

          <form
            className="review-form"
            onSubmit={handleSubmit}
          >

            <h3>Write a Review</h3>

            <p className="form-subtitle">
              Your honest feedback is appreciated.
            </p>

            <div className="form-row">

              <div className="form-group">

                <label htmlFor="review-name">
                  Your Name *
                </label>

                <input
                  id="review-name"
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />

              </div>

              <div className="form-group">

                <label htmlFor="review-location">
                  Location
                </label>

                <input
                  id="review-location"
                  type="text"
                  name="location"
                  placeholder="e.g. Bengaluru"
                  value={form.location}
                  onChange={handleChange}
                />

              </div>

            </div>

            <div className="form-row">

              <div className="form-group">

                <label htmlFor="review-service">
                  Painting Service *
                </label>

                <select
                  id="review-service"
                  name="service"
                  value={form.service}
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

                  <option value="Commercial Painting">
                    Commercial Painting
                  </option>

                  <option value="Texture Painting">
                    Texture Painting
                  </option>

                </select>

              </div>

              <div className="form-group">

                <label htmlFor="review-rating">
                  Your Rating *
                </label>

                <select
                  id="review-rating"
                  name="rating"
                  value={form.rating}
                  onChange={handleChange}
                  required
                >

                  <option value="5">
                    ★★★★★ Excellent
                  </option>

                  <option value="4">
                    ★★★★ Very Good
                  </option>

                  <option value="3">
                    ★★★ Good
                  </option>

                  <option value="2">
                    ★★ Average
                  </option>

                  <option value="1">
                    ★ Poor
                  </option>

                </select>

              </div>

            </div>

            <div className="form-group">

              <label htmlFor="review-text">
                Your Review *
              </label>

              <textarea
                id="review-text"
                name="text"
                rows="5"
                maxLength={2000}
                placeholder="Tell us about your painting experience..."
                value={form.text}
                onChange={handleChange}
                required
              />

            </div>

            <button
              type="submit"
              className="submit-review"
            >
              Submit Review
            </button>

          </form>

        </div>

      </section>

      {/* ================= BOTTOM CTA ================= */}

      <section className="reviews-cta">

        <h2>Ready to transform your home?</h2>

        <p>
          Book a free inspection and get your painting journey started.
        </p>

        <Link
          to="/book-inspection"
          className="cta-button"
        >
          Book Free Inspection
        </Link>

      </section>

    </div>
  );
}

export default Rev;
