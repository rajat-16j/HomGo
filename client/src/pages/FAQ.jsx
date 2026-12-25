
import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./FAQ.css";

const faqData = [
  {
    category: "General",
    question: "What is HomGo?",
    answer:
      "HomGo is a home improvement platform that helps customers discover and book professional painting and home improvement services.",
  },
  {
    category: "General",
    question: "Which locations does HomGo serve?",
    answer:
      "Service availability depends on your location. Contact our support team to confirm whether HomGo services are available in your area.",
  },
  {
    category: "Booking",
    question: "How can I book a painting service?",
    answer:
      "Explore our services, select the service you need, and submit your booking or inspection request through the website. Our team will assist you with the next steps.",
  },
  {
    category: "Booking",
    question: "Can I schedule a home inspection?",
    answer:
      "Yes. You can request a home inspection through the Book Inspection option. Our team can coordinate the next steps with you.",
  },
  {
    category: "Booking",
    question: "Can I reschedule my booking?",
    answer:
      "For changes to an existing booking, please contact HomGo support with your booking details. Our team will help you check the available options.",
  },
  {
    category: "Painting Services",
    question: "What painting services does HomGo offer?",
    answer:
      "HomGo offers interior painting, exterior painting, texture painting, waterproof coating, and wall putty services.",
  },
  {
    category: "Painting Services",
    question: "Which paint brands are available?",
    answer:
      "Depending on the selected service and availability, options may include Asian Paints, Berger, Dulux, and Nerolac.",
  },
  {
    category: "Painting Services",
    question: "How is the painting cost calculated?",
    answer:
      "The estimated cost may depend on the area, surface condition, selected paint, service type, and project requirements. A final estimate can be discussed after inspection.",
  },
  {
    category: "Payments",
    question: "How can I know the final service cost?",
    answer:
      "The final estimate depends on your project requirements and inspection. Please confirm the quotation with the HomGo team before proceeding.",
  },
  {
    category: "Payments",
    question: "Where can I get help with a payment issue?",
    answer:
      "If you experience a payment issue, contact our support team and share your booking details and payment reference, if available.",
  },
  {
    category: "Account",
    question: "How can I update my profile information?",
    answer:
      "Log in to your HomGo account, open My Profile, and update the information you want to change.",
  },
  {
    category: "Account",
    question: "How can I delete my HomGo account?",
    answer:
      "You can find the account deletion option under Account & Data in your profile. Follow the verification steps shown there.",
  },
];

const categories = [
  "All",
  "General",
  "Booking",
  "Painting Services",
  "Payments",
  "Account",
];

export default function FAQ() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [openIndex, setOpenIndex] = useState(null);

  const filteredFAQs = useMemo(() => {
    return faqData.filter((faq) => {
      const matchesCategory =
        activeCategory === "All" ||
        faq.category === activeCategory;

      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        faq.question.toLowerCase().includes(searchText) ||
        faq.answer.toLowerCase().includes(searchText);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const handleCategory = (category) => {
    setActiveCategory(category);
    setOpenIndex(null);
  };

  const handleSearch = (value) => {
    setSearch(value);
    setOpenIndex(null);
  };

  return (
    <div className="homgo-faq-page">
      {/* HERO */}
      <section className="faq-hero">
        <div className="faq-hero-content">
          <span className="faq-eyebrow">
            HOMGO HELP CENTRE
          </span>

          <h1>
            Got Questions?
            <br />
            <span>We've Got Answers.</span>
          </h1>

          <p>
            Everything you need to know about HomGo services,
            bookings, and your home improvement journey.
          </p>

          <div className="faq-search">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Search your question..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
            />

            {search && (
              <button
                type="button"
                onClick={() => handleSearch("")}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          <div className="faq-hero-note">
            <span>✓</span>
            Find quick answers and get back to planning your home.
          </div>
        </div>

        <div className="faq-hero-art" aria-hidden="true">
          <div className="faq-art-circle">
            <div className="faq-art-house">
              <span>⌂</span>
            </div>
            <div className="faq-art-question">?</div>
            <div className="faq-art-dot dot-one" />
            <div className="faq-art-dot dot-two" />
          </div>
        </div>
      </section>

      {/* FAQ CONTENT */}
      <section className="faq-content">
        <div className="faq-section-heading">
          <span className="faq-eyebrow">HELP & SUPPORT</span>
          <h2>Frequently Asked Questions</h2>
          <p>
            Browse by category or search to find the answer you need.
          </p>
        </div>

        {/* CATEGORY FILTERS */}
        <div className="faq-categories">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={
                activeCategory === category ? "active" : ""
              }
              onClick={() => handleCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {/* QUESTIONS */}
        <div className="faq-accordion">
          {filteredFAQs.length > 0 ? (
            filteredFAQs.map((faq, index) => (
              <article
                className={`faq-item ${
                  openIndex === index ? "expanded" : ""
                }`}
                key={faq.question}
              >
                <button
                  className="faq-question"
                  type="button"
                  aria-expanded={openIndex === index}
                  onClick={() =>
                    setOpenIndex(
                      openIndex === index ? null : index
                    )
                  }
                >
                  <span className="faq-question-text">
                    <small>{faq.category}</small>
                    {faq.question}
                  </span>

                  <span className="faq-toggle">
                    {openIndex === index ? "−" : "+"}
                  </span>
                </button>

                {openIndex === index && (
                  <div className="faq-answer">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </article>
            ))
          ) : (
            <div className="faq-empty">
              <span>⌕</span>
              <h3>No questions found</h3>
              <p>
                Try another search term or choose a different category.
              </p>

              <button
                type="button"
                onClick={() => {
                  handleSearch("");
                  handleCategory("All");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        <p className="faq-result-count">
          Showing {filteredFAQs.length} of {faqData.length} questions
        </p>
      </section>

      {/* SUPPORT CTA */}
      <section className="faq-contact">
        <div className="faq-contact-icon">✉</div>

        <div className="faq-contact-text">
          <span className="faq-eyebrow">NEED MORE HELP?</span>
          <h2>Still have questions?</h2>
          <p>
            Our support team is here to help you with your
            home improvement journey.
          </p>
        </div>

        <Link to="/customer/support" className="faq-contact-btn">
          Contact Support <span>→</span>
        </Link>
      </section>
    </div>
  );
}
