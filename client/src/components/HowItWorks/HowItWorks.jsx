import "./HowItWorks.css";

function HowItWorks() {
  return (
    <section className="how-it-works">
      <h2>How It Works</h2>

      <div className="steps">

        <div className="step-card">
          <div className="step-number">1</div>
          <h3>Book Inspection</h3>
          <p>
            Schedule a free painting inspection at your home.
          </p>
        </div>

        <div className="step-card">
          <div className="step-number">2</div>
          <h3>Get Quotation</h3>
          <p>
            Receive transparent pricing and painting recommendations.
          </p>
        </div>

        <div className="step-card">
          <div className="step-number">3</div>
          <h3>Painting Begins</h3>
          <p>
            Our verified painters complete the work professionally.
          </p>
        </div>

        <div className="step-card">
          <div className="step-number">4</div>
          <h3>Final Quality Check</h3>
          <p>
            We ensure premium finish and customer satisfaction.
          </p>
        </div>

      </div>
    </section>
  );
}

export default HowItWorks;