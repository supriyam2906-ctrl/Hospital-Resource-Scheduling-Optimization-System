import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Login from "./Login";
import Register from "./Register";
import Dashboard from "./Dashboard";
import Resources from "./Resources";
import Booking from "./Booking";
import Reports from "./Reports";
import AdminApproval from "./AdminApproval";
import Maintenance from "./Maintenance";

function App() {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user"));

  const hideNavbarRoutes = ["/login", "/register"];
  const shouldHideNavbar = hideNavbarRoutes.includes(location.pathname);

  return (
    <>
      {user && !shouldHideNavbar && <Navbar />}

      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/admin-approval" element={<AdminApproval />} />
        <Route path="/maintenance" element={<Maintenance />} />


      </Routes>
    </>
  );
}

export default App;