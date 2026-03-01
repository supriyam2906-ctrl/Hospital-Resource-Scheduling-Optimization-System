import { useEffect, useState } from "react";
import API from "./api";

function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user"));
  const token = user?.token;

  const [resources, setResources] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [myRequests, setMyRequests] = useState([]);

  const fetchData = async () => {
    try {
      const resResources = await API.get("/resources", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const resBookings = await API.get("/bookings", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setResources(resResources.data);
      setBookings(resBookings.data);

      if (user.role === "staff") {
        const resMy = await API.get("/my-requests", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMyRequests(resMy.data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalResources = resources.length;
  const totalUnits = resources.reduce(
    (sum, r) => sum + r.totalQuantity,
    0
  );

  const totalMaintenance = resources.reduce(
    (sum, r) => sum + (r.maintenanceUnits?.length || 0),
    0
  );

  const approvedBookings = bookings.filter(
    (b) => b.status === "approved"
  ).length;

  const pendingBookings = bookings.filter(
    (b) => b.status === "pending"
  ).length;

  return (
    <div className="container mt-4">

      <h3 className="fw-bold mb-4">
        👋 Welcome, {user.name}
      </h3>

      {/* ================= COLORFUL CARDS ================= */}

      <div className="row g-4 mb-4">

        <div className="col-md-3">
          <div className="card text-white shadow border-0"
            style={{ background: "linear-gradient(135deg, #4e73df, #224abe)" }}>
            <div className="card-body text-center">
              <h6>Total Resources</h6>
              <h3 className="fw-bold">{totalResources}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card text-white shadow border-0"
            style={{ background: "linear-gradient(135deg, #1cc88a, #17a673)" }}>
            <div className="card-body text-center">
              <h6>Total Units</h6>
              <h3 className="fw-bold">{totalUnits}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card text-white shadow border-0"
            style={{ background: "linear-gradient(135deg, #f6c23e, #dda20a)" }}>
            <div className="card-body text-center">
              <h6>Approved Bookings</h6>
              <h3 className="fw-bold">{approvedBookings}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card text-white shadow border-0"
            style={{ background: "linear-gradient(135deg, #e74a3b, #be2617)" }}>
            <div className="card-body text-center">
              <h6>Maintenance Units</h6>
              <h3 className="fw-bold">{totalMaintenance}</h3>
            </div>
          </div>
        </div>

      </div>

      {/* ================= ADMIN INFO ================= */}

      {user.role === "admin" && (
        <div className="alert alert-warning shadow-sm">
          🔔 Pending Approval Requests:
          <strong className="ms-2">{pendingBookings}</strong>
        </div>
      )}

      {/* ================= RECENT ACTIVITY ================= */}

      <div className="card shadow-sm border-0">
        <div className="card-body">
          <h5 className="mb-3">
            {user.role === "admin"
              ? "📋 Recent Bookings"
              : "📌 My Recent Requests"}
          </h5>

          <div className="table-responsive">
            <table className="table table-hover text-center align-middle">
              <thead className="table-light">
                <tr>
                  <th>Resource</th>
                  <th>Unit</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(user.role === "admin"
                  ? bookings.slice(0, 5)
                  : myRequests.slice(0, 5)
                ).map((b) => (
                  <tr key={b._id}>
                    <td>{b.resource?.name}</td>
                    <td>
                      <span className="badge bg-secondary">
                        {b.unitNumber}
                      </span>
                    </td>
                    <td>
                      {b.status === "approved" && (
                        <span className="badge bg-success">
                          Approved
                        </span>
                      )}
                      {b.status === "pending" && (
                        <span className="badge bg-warning text-dark">
                          Pending
                        </span>
                      )}
                      {b.status === "rejected" && (
                        <span className="badge bg-danger">
                          Rejected
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      </div>

    </div>
  );
}

export default Dashboard;