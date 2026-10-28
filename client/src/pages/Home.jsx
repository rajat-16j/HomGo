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
      <Services />
      <Brands/>
      <HowItWorks />
      <Rev />
      <Testimonials />
      <CTA />
      <Stats />
    </>
  );
}
export default Home;