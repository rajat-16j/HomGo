import { Link } from "react-router-dom";
import { services } from "../../data/servicesData";
import ServiceCard from "./ServiceCard";
import "./Services.css";

function Services() {
  return (
    <section className="services">
      <div className="services-heading">
        <span>OUR SERVICES</span>

        <h2>
          Professional Painting
          <br />
          Solutions
        </h2>

        <p>
          Give your home a fresh new look with premium painting
          services, experienced professionals, and trusted brands.
        </p>
      </div>

      <div className="services-grid">
        {services.map((service) => (
          <ServiceCard
            key={service.id}
            service={service}
          />
        ))}
      </div>

      <div className="services-btn">
        <Link to="/services">
          Explore All Services
        </Link>
      </div>
    </section>
  );
}

export default Services;