
import Navbar from "./Navbar/Navbar";
import Footer from "./Footer/Footer";

function CustomerLayout({ children }) {
  return (
    <>
      <Navbar />

      <main className="customer-layout-content">
        {children}
      </main>

      <Footer />
    </>
  );
}

export default CustomerLayout;
