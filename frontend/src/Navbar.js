import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand" to="/dashboard">
          Hospital System
        </Link>

        <div>
          {user && (
  <>
                <Link className="btn btn-outline-light me-2" to="/dashboard">
                  Dashboard
                </Link>

                <Link className="btn btn-outline-light me-2" to="/resources">
                  Resources
                </Link>

                <Link className="btn btn-outline-light me-2" to="/booking">
                  Booking
                </Link>
                {user.role === "admin" && (
                  <Link className="btn btn-outline-light me-2" to="/maintenance">
                    Maintenance
                  </Link>
                )}

                <Link className="btn btn-outline-light me-2" to="/reports">
                  Reports
                </Link>

                {/* 🔥 Admin Button */}
                {user.role === "admin" && (
                  <Link
                    className="btn btn-warning text-dark me-2"
                    to="/admin-approval"
                  >
                    Pending Approvals
                  </Link>
                )}

                {/* 🔥 Staff Button */}
                {user.role === "staff" && (
                  <Link
                    className="btn btn-info text-dark me-2"
                    to="/admin-approval"
                  >
                    My Requests
                  </Link>
                )}

                <button className="btn btn-danger" onClick={logout}>
                  Logout
                </button>
              </>
            )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;