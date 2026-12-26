import { Link } from "react-router-dom";
import "./ServiceCard.css";

function ServiceCard({ service }) {

  const getStartingPrice = () => {
    switch (service.name) {
      case "Interior Painting":
        return 7;

      case "Exterior Painting":
        return 7;

      case "Texture Painting":
        return 25;

      default:
        return service.packages?.economy?.rate || 0;
    }
  };

  return (
    <div className="service-card">

      <div className="service-icon">
        🎨
      </div>

      <h3>{service.name}</h3>

      <p>{service.description}</p>

      <div className="price">
        <p>Starting from</p>

        <span>
          ₹{getStartingPrice()}/sq.ft
        </span>
      </div>

      <Link
        className="details-btn"
        to="/services"
      >
        View Details →
      </Link>

    </div>
  );
}

export default ServiceCard;