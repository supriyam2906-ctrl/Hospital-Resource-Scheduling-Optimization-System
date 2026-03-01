import { useEffect, useState } from "react";
import API from "./api";

function AdminApproval() {
  const user = JSON.parse(localStorage.getItem("user"));
  const token = user?.token;

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);

      if (user.role === "admin") {
        const res = await API.get("/bookings", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const pending = res.data.filter(
          (b) => b.status === "pending"
        );

        setBookings(pending);
      } else {
            const res = await API.get("/my-requests", {
                headers: { Authorization: `Bearer ${token}` },
            });

            setBookings(res.data);   // 🔥 no filtering here
        }

      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token, user.role]);

  const approve = async (id) => {
    try {
      await API.put(
        `/bookings/${id}/approve`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Booking approved ✅");
      fetchData(); // refresh without reload
    } catch (error) {
      alert("Approval failed ❌");
    }
  };

  const reject = async (id) => {
    try {
      await API.put(
        `/bookings/${id}/reject`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Booking rejected ❌");
      fetchData(); // refresh without reload
    } catch (error) {
      alert("Reject failed ❌");
    }
  };

  return (
    <div className="container mt-4">
      <h3 className="text-center mb-4">
        {user.role === "admin"
          ? "Pending Approval Requests"
          : "My Booking Requests"}
      </h3>

      {loading ? (
        <p className="text-center">Loading...</p>
      ) : (
        <table className="table table-bordered table-striped text-center">
          <thead className="table-dark">
            <tr>
              <th>Unit</th>
              <th>Booked From</th>
              <th>Booked Till</th>
              {user.role === "admin" && (
                      <th>Requested By</th>   
              )}
              <th>Status</th>
              {user.role === "admin" && <th>Action</th>}
            </tr>
          </thead>

          <tbody>
            {bookings.map((b) => (
              <tr key={b._id}>
                <td>
                  {b.resource?.name}-{b.unitNumber}
                </td>

                <td>
                  {b.startDate} {b.startTime}
                </td>

                <td>
                  {b.endDate} {b.endTime}
                </td>
                {user.role === "admin" && (
                    <td>{b.user?.name}</td>  
              )}
                <td>
                    {b.status === "pending" && (
                        <span className="badge bg-warning text-dark">Pending</span>
                    )}

                    {b.status === "approved" && (
                        <>
                        <span className="badge bg-success me-2">Approved</span>
                        {b.approvedBy && (
                            <small className="text-muted">
                            by {b.approvedBy.name}
                            </small>
                        )}
                        </>
                    )}

                    {b.status === "rejected" && (
                        <>
                        <span className="badge bg-danger me-2">Rejected</span>
                        {b.approvedBy && (
                            <small className="text-muted">
                            by {b.approvedBy.name}
                            </small>
                        )}
                        </>
                    )}
                    </td>

                {user.role === "admin" && (
                  <td>
                    <button
                      className="btn btn-success btn-sm me-2"
                      onClick={() => approve(b._id)}
                    >
                      Approve
                    </button>

                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => reject(b._id)}
                    >
                      Reject
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!loading && bookings.length === 0 && (
        <p className="text-center mt-3">
          No requests found
        </p>
      )}
    </div>
  );
}

export default AdminApproval;



