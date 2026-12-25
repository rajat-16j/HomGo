
import { useState } from "react";
import "./PaintingCard.css";
import EstimateModal from "./EstimateModal";
import { useNavigate } from "react-router-dom";

function PaintingCard({ service }) {
  const [showCalculator, setShowCalculator] = useState(false);
  const navigate = useNavigate();

  // Navigate to booking page with selected service
  const handleBookInspection = () => {
    navigate("/book-inspection", {
      state: {
        selectedServiceName: service.name,
      },
    });
  };

  return (
    <>
      <div className="painting-card">

        {/* Service Image */}
        <div className="painting-image">
          <img
            src={service.image}
            alt={service.name}
          />
          <span className="service-tag">
            Premium Service
          </span>
        </div>

        {/* Card Content */}
        <div className="painting-content">
          <h2>{service.name}</h2>

          <p className="service-description">
            {service.description}
          </p>

          <div className="service-features">
            {service.features.slice(0, 4).map((feature, index) => (
              <div className="feature-item" key={index}>
                ✔ {feature}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Section */}
        <div className="painting-footer">

          <div className="price-box">
            <span>Starting From</span>
            <h2>
              ₹{service.packages.economy.rate}
              <small>/sq.ft</small>
            </h2>
          </div>

          <div className="service-info">
            <div>
              <span className="info-title">Warranty</span>
              <strong>{service.warranty.economy}</strong>
            </div>

            <div>
              <span className="info-title">Completion</span>
              <strong>{service.completionTime.economy}</strong>
            </div>
          </div>

          {/* Buttons */}
          <div className="card-buttons">

            <button
              type="button"
              className="calculator-btn"
              onClick={() => setShowCalculator(true)}
            >
              🧮 Estimate Calculator
            </button>

            <button
              type="button"
              className="inspection-btn"
              onClick={handleBookInspection}
            >
              📅 Book Inspection
            </button>

          </div>
        </div>
      </div>

      {/* Estimate Modal */}
      {showCalculator && (
        <EstimateModal
          service={service}
          onClose={() => setShowCalculator(false)}
        />
      )}
    </>
  );
}

export default PaintingCard;
