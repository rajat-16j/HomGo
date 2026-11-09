
import Navbar from "../components/Navbar/Navbar";
import Hero from "../components/Hero/Hero";
import Stats from "../components/Stats/Stats";
import Services from "../components/Services/Services";
import Brands from "../components/Brands/Brands";
import HowItWorks from "../components/HowItWorks/HowItWorks";
import Rev from "../components/Rev/Rev";
import Testimonials from "../components/Testimonials/Testimonials";
import CTA from "../components/CTA/CTA";

function Home() {
  return (
    <>
      <Navbar />

      <Hero />

      <div data-reveal>
        <Services />
      </div>

      <div data-reveal>
        <Brands />
      </div>

      <div data-reveal>
        <HowItWorks />
      </div>

      <div data-reveal>
        <Rev />
      </div>

      <div data-reveal>
        <Testimonials />
      </div>

      <div data-reveal>
        <CTA />
      </div>

      <div data-reveal>
        <Stats />
      </div>
    </>
  );
}

export default Home;
