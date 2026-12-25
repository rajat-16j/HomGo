import "./Testimonials.css";

function Testimonials() {
  return (
    <section className="testimonials">

      <h2>What Our Customers Say</h2>

      <div className="testimonial-grid">

        <div className="testimonial-card">
          <p>
            "Excellent painting quality. The team completed
            everything before the deadline."
          </p>
          <h4>— Ashish Singh, Bengaluru</h4>
        </div>

        <div className="testimonial-card">
          <p>
            "Very professional painters and transparent pricing.
            Highly recommended."
          </p>
          <h4>— Aman Kumar, Sarjapur</h4>
        </div>

        <div className="testimonial-card">
          <p>
            "My house looks completely transformed. Great service!"
          </p>
          <h4>— Saurabh Singh, Bommasandra</h4>
        </div>

      </div>

    </section>
  );
}

export default Testimonials;