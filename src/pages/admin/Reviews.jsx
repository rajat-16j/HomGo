import "./Reviews.css";

const reviews = [
  {
    id: 1,
    customer: "Rajat Ranjan",
    service: "Interior Painting",
    rating: 5,
    review: "Excellent work. Very professional painters.",
    date: "28 Jul 2026",
  },
  {
    id: 2,
    customer: "Amit Kumar",
    service: "Texture Painting",
    rating: 4,
    review: "Quality was good and completed on time.",
    date: "26 Jul 2026",
  },
  {
    id: 3,
    customer: "Rohit Sharma",
    service: "Exterior Painting",
    rating: 5,
    review: "Highly recommended service.",
    date: "25 Jul 2026",
  },
];

function Reviews() {
  return (
    <div className="reviews-page">

      <div className="reviews-header">

        <div>
          <h1>Customer Reviews</h1>
          <p>View all customer feedback and ratings.</p>
        </div>

      </div>

      <div className="reviews-grid">

        {reviews.map((item) => (

          <div className="review-card" key={item.id}>

            <div className="review-top">

              <div className="review-avatar">
                {item.customer.charAt(0)}
              </div>

              <div>

                <h3>{item.customer}</h3>

                <span>{item.service}</span>

              </div>

            </div>

            <div className="rating">

              {"⭐".repeat(item.rating)}

            </div>

            <p className="review-text">

              "{item.review}"

            </p>

            <div className="review-footer">

              <span>{item.date}</span>

              <button>View</button>

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}

export default Reviews;