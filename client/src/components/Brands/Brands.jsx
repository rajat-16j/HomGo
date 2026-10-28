import "./brands.css";

const brands = [
  {
    name: "Asian Paints",
    logo: "/images/Brands/ASIANPAINT.NS-6124f67e.png",
  },
  {
    name: "Berger Paints",
    logo: "/images/Brands/Berger-Paints-Logo-Vector_logoshape.png",
  },
  {
    name: "Birla Opus",
    logo: "/images/Brands/Birla-Opus-Logo.png",
  },
  {
    name: "Nerolac",
    logo: "/images/Brands/kansai-nerolac-logo-png_seeklogo-218600.png",
  },
  {
    name: "Nippon Paint",
    logo: "/images/Brands/nippon.png",
  },
  {
    name: "Dulux",
    logo: "/images/Brands/dulux.png",
  },
];

function Brands() {
  return (
    <section className="brands">
      <h2>Trusted Paint Brands</h2>

      <p>
        We use premium quality paints from India's most trusted brands.
      </p>

      <div className="slider">
        <div className="slide-track">

          {[...brands, ...brands].map((brand, index) => (
            <div className="slide" key={index}>
              <div className="logo-box">
                <img src={brand.logo} alt={brand.name} />
              </div>

              <h4>{brand.name}</h4>
            </div>
          ))}

        </div>
      </div>
    </section>
  );
}

export default Brands;