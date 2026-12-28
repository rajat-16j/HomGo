
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useEffect, useState, useRef } from "react";

/* ================= USER PAGES ================= */

import Home from "./pages/Home";
import ServicePage from "./pages/ServicePage";
import Login from "./pages/Login";
import Register from "./pages/Register";

import MainLayout from "./components/MainLayout";
import ScrollToTop from "./components/ScrollToTop";
import ScrollReveal from "./components/ScrollReveal";

import HowItWorks from "./components/HowItWorks/HowItWorks";
import Rev from "./components/Rev/Rev";
import ContactUs from "./components/ContactUs/ContactUs";
import AboutHomGo from "./components/AboutHomGo/AboutHomGo";

import BookInspection from "./pages/BookInspection";
import BookingSuccess from "./components/Booking/BookingSuccess";
import SplashScreen from "./components/SplashScreen/SplashScreen";

/* ================= CUSTOMER PAGES ================= */

import MyBookings from "./pages/customer/MyBookings";
import MyProfile from "./pages/customer/MyProfile";
import CustomerInspections from "./pages/customer/CustomerInspections";
import CustomerPainters from "./pages/customer/CustomerPainters";
import CustomerNotifications from "./pages/customer/CustomerNotifications";
import CustomerSupport from "./pages/customer/CustomerSupport";

import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermConditions from "./pages/TermConditions";
import FAQ from "./pages/FAQ";

/* ================= ADMIN ================= */

import AdminLayout from "./pages/admin/AdminLayout";

import Dashboard from "./pages/admin/Dashboard";
import Enquiries from "./pages/admin/Enquiries";
import Bookings from "./pages/admin/Bookings";
import Customers from "./pages/admin/Customers";
import Services from "./pages/admin/Services";
import Reviews from "./pages/admin/Reviews";
import Gallery from "./pages/admin/Gallery";
import Painters from "./pages/admin/Painters";
import Payments from "./pages/admin/Payments";
import Settings from "./pages/admin/Settings";
import AdminTickets from "./pages/admin/AdminTickets";
import Reports from "./pages/admin/Reports";

import Quotations from "./pages/admin/Quotations";

/* ================= PAINTER ================= */

import PainterRegister from "./pages/painter/PainterRegister";
import PainterDashboard from "./pages/painter/PainterDashboard";


/* ================= OFFLINE GUARD ================= */

function OfflineGuard() {

  const [isOnline, setIsOnline] = useState(
    () => navigator.onLine
  );

  const location = useLocation();
  const navigate = useNavigate();

  const lastOnlinePath = useRef(
    location.pathname + location.search + location.hash
  );

  // Detect internet connection
  useEffect(() => {

    const handleOnline = () => {
      setIsOnline(true);
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };

  }, []);

  // Remember the last page visited while online
  useEffect(() => {

    const currentPath =
      location.pathname + location.search + location.hash;

    if (isOnline) {

      lastOnlinePath.current = currentPath;

    } else if (currentPath !== lastOnlinePath.current) {

      // Prevent navigation while offline
      navigate(lastOnlinePath.current, {
        replace: true,
      });

    }

  }, [location, isOnline, navigate]);

  // Offline screen
  if (!isOnline) {

    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 999999,
          background: "#FDFBD4",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "20px",
        }}
      >

        <div
          style={{
            background: "#ffffff",
            width: "100%",
            maxWidth: "420px",
            padding: "35px 25px",
            borderRadius: "18px",
            textAlign: "center",
            boxShadow: "0 10px 40px rgba(0,0,0,0.10)",
          }}
        >

          <div
            style={{
              fontSize: "55px",
              marginBottom: "15px",
            }}
          >
            📡
          </div>

          <h2
            style={{
              color: "#222222",
              marginBottom: "12px",
            }}
          >
            No Internet Connection
          </h2>

          <p
            style={{
              color: "#666666",
              lineHeight: "1.6",
            }}
          >
            You are currently offline.

            Please check your internet connection
            to continue using HomGo.
          </p>

          <div
            style={{
              marginTop: "20px",
              color: "#D97706",
              fontWeight: "600",
            }}
          >
            Waiting for connection...
          </div>

          <div
            style={{
              marginTop: "15px",
              fontSize: "13px",
              color: "#888888",
            }}
          >
            HomGo | Your Home, Our Expertise
          </div>

        </div>

      </div>
    );
  }

  return null;
}


/* ================= ADMIN PROTECTED ROUTE ================= */

function AdminProtectedRoute({ children }) {

  const token =
    localStorage.getItem("adminToken") ||
    sessionStorage.getItem("adminToken");

  const role =
    localStorage.getItem("adminRole") ||
    sessionStorage.getItem("adminRole");

  if (!token || role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  return children;
}


/* ================= CUSTOMER PROTECTED ROUTE ================= */

function CustomerProtectedRoute({ children }) {

  const localLogin = localStorage.getItem("customerLoggedIn");
  const sessionLogin = sessionStorage.getItem("customerLoggedIn");

  const localRole = localStorage.getItem("customerRole");
  const sessionRole = sessionStorage.getItem("customerRole");

  const isLoggedIn =
    localLogin === "true" || sessionLogin === "true";

  const role = localRole || sessionRole || "customer";

  if (!isLoggedIn || role === "admin" || role === "painter") {
    return <Navigate to="/login" replace />;
  }

  return children;
}


/* ================= PAINTER PROTECTED ROUTE ================= */

function PainterProtectedRoute({ children }) {

  const token =
    localStorage.getItem("painterToken") ||
    sessionStorage.getItem("painterToken");

  const role =
    localStorage.getItem("painterRole") ||
    sessionStorage.getItem("painterRole");

  if (!token || role !== "painter") {
    return <Navigate to="/login" replace />;
  }

  return children;
}


/* ================= CUSTOMER ROUTE WRAPPER ================= */

function CustomerFeature({ children }) {

  return (
    <CustomerProtectedRoute>
      <MainLayout>{children}</MainLayout>
    </CustomerProtectedRoute>
  );
}


/* ================= APP ================= */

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

      {/* GLOBAL OFFLINE PROTECTION */}
      <OfflineGuard />

      <ScrollToTop />
      <ScrollReveal />

      <Routes>

        {/* ================= PUBLIC WEBSITE ================= */}

        <Route
          path="/"
          element={
            <MainLayout>
              <Home />
            </MainLayout>
          }
        />

        <Route
          path="/services"
          element={
            <MainLayout>
              <ServicePage />
            </MainLayout>
          }
        />

        <Route
          path="/how-it-works"
          element={
            <MainLayout>
              <HowItWorks />
            </MainLayout>
          }
        />

        <Route
          path="/reviews"
          element={
            <MainLayout>
              <Rev />
            </MainLayout>
          }
        />

        <Route
          path="/about-homgo"
          element={
            <MainLayout>
              <AboutHomGo />
            </MainLayout>
          }
        />

        <Route
          path="/contact-us"
          element={
            <MainLayout>
              <ContactUs />
            </MainLayout>
          }
        />

        {/* ================= FAQ PAGE ================= */}

        <Route
          path="/faqs"
          element={
            <MainLayout>
              <FAQ />
            </MainLayout>
          }
        />

        <Route
          path="/faq"
          element={<Navigate to="/faqs" replace />}
        />

        {/* ================= LEGAL PAGES ================= */}

        <Route
          path="/privacy-policy"
          element={
            <MainLayout>
              <PrivacyPolicy />
            </MainLayout>
          }
        />

        <Route
          path="/terms-and-conditions"
          element={
            <MainLayout>
              <TermConditions />
            </MainLayout>
          }
        />

        {/* ================= AUTHENTICATION ================= */}

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/admin/login"
          element={<Navigate to="/login" replace />}
        />

        <Route
          path="/painter/login"
          element={<Navigate to="/login" replace />}
        />

        {/* ================= PAINTER REGISTRATION ================= */}

        <Route
          path="/painter/register"
          element={<PainterRegister />}
        />

        {/* ================= PUBLIC BOOKING ================= */}

        <Route
          path="/book-inspection"
          element={
            <MainLayout>
              <BookInspection />
            </MainLayout>
          }
        />

        <Route
          path="/booking-success"
          element={
            <MainLayout>
              <BookingSuccess />
            </MainLayout>
          }
        />

        {/* ================= CUSTOMER ACCOUNT ================= */}

        <Route
          path="/customer/bookings"
          element={
            <CustomerFeature>
              <MyBookings />
            </CustomerFeature>
          }
        />

        <Route
          path="/customer/inspections"
          element={
            <CustomerFeature>
              <CustomerInspections />
            </CustomerFeature>
          }
        />

        <Route
          path="/customer/painters"
          element={
            <CustomerFeature>
              <CustomerPainters />
            </CustomerFeature>
          }
        />

        <Route
          path="/customer/notifications"
          element={
            <CustomerFeature>
              <CustomerNotifications />
            </CustomerFeature>
          }
        />

        <Route
          path="/customer/support"
          element={
            <CustomerFeature>
              <CustomerSupport />
            </CustomerFeature>
          }
        />

        <Route
          path="/customer/profile"
          element={
            <CustomerFeature>
              <MyProfile />
            </CustomerFeature>
          }
        />

        <Route
          path="/customer/addresses"
          element={
            <CustomerFeature>
              <div className="customer-feature-page">
                <section className="customer-feature-card">
                  <h1>Saved Addresses</h1>
                  <p>
                    Manage your saved addresses from your profile.
                  </p>
                </section>
              </div>
            </CustomerFeature>
          }
        />

        {/* ================= OLD CUSTOMER DASHBOARD URLS ================= */}

        <Route
          path="/customer"
          element={<Navigate to="/" replace />}
        />

        <Route
          path="/customer/dashboard"
          element={<Navigate to="/" replace />}
        />

        <Route
          path="/user/dashboard"
          element={<Navigate to="/" replace />}
        />

        {/* ================= PAINTER DASHBOARD ================= */}

        <Route
          path="/painter/dashboard"
          element={
            <PainterProtectedRoute>
              <PainterDashboard />
            </PainterProtectedRoute>
          }
        />

        {/* ================= ADMIN PANEL ================= */}

        <Route
          path="/admin"
          element={
            <AdminProtectedRoute>
              <AdminLayout />
            </AdminProtectedRoute>
          }
        >

          <Route index element={<Dashboard />} />

          <Route path="dashboard" element={<Dashboard />} />

          <Route path="enquiries" element={<Enquiries />} />

          <Route path="tickets" element={<AdminTickets />} />

          <Route path="bookings" element={<Bookings />} />

          <Route path="quotations" element={<Quotations />} />

          <Route path="customers" element={<Customers />} />

          <Route path="services" element={<Services />} />

          <Route path="reviews" element={<Reviews />} />

          <Route path="gallery" element={<Gallery />} />

          <Route path="painters" element={<Painters />} />

          <Route path="payments" element={<Payments />} />

          <Route path="settings" element={<Settings />} />

          <Route path="reports" element={<Reports />} />

        </Route>

        {/* ================= 404 PAGE ================= */}

        <Route
          path="*"
          element={
            <MainLayout>
              <div className="app-not-found">
                <h1>404 | Page Not Found</h1>
                <p>
                  The page you are looking for does not exist.
                </p>
                <a href="/">Back to Home</a>
              </div>
            </MainLayout>
          }
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;
