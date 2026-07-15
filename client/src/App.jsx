import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect, useState } from "react";

import Home from "./pages/Home";
import ServicePage from "./pages/ServicePage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import BookInspection from "./pages/BookInspection";
import BookingSuccess from "./components/Booking/BookingSuccess";

import SplashScreen from "./components/SplashScreen/SplashScreen";

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 4500);

    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return <SplashScreen />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/services" element={<ServicePage />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />
        <Route
  path="/booking-success"
  element={<BookingSuccess />}
/>

        {/* Book Inspection Route */}
        <Route
          path="/book-inspection"
          element={<BookInspection />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;