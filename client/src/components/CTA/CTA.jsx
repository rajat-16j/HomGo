
import { useNavigate } from "react-router-dom";
import "./CTA.css";

function CTA() {
  const navigate = useNavigate();

  return (
    <section className="cta">
      <div className="cta-content">
        <h2>
          Let our experts Reimagine your Place !
        </h2>

        <h5>
          Beautiful Walls. Better Living. HomGo Promise
        </h5>

        <button onClick={() => navigate("/book-inspection")}>
          Book Free Inspection
        </button>
      </div>
    </section>
  );
}

export default CTA;
