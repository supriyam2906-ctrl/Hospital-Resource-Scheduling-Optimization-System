import { useEffect, useState } from "react";
import API from "./api";

function Reports() {
  const user = JSON.parse(localStorage.getItem("user"));
  const token = user?.token;

  const [resources, setResources] = useState([]);
  const [selectedResource, setSelectedResource] = useState("");
  const [reportData, setReportData] = useState(null);

  // Fetch resources
  useEffect(() => {
    const fetchResources = async () => {
      try {
        const res = await API.get("/resources", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setResources(res.data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchResources();
  }, [token]);

  // Fetch report
  const fetchReport = async (resourceId) => {
    if (!resourceId) {
      setReportData(null);
      return;
    }

    try {
      const res = await API.get(
        `/reports?resourceId=${resourceId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setReportData(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleChange = (e) => {
    const value = e.target.value;
    setSelectedResource(value);
    fetchReport(value);
  };

  return (
    <div className="container mt-4">
      <h3 className="mb-4 text-center">Resource Report</h3>

      <div className="mb-3">
        <label>Select Resource</label>
        <select
          className="form-control"
          value={selectedResource}
          onChange={handleChange}
        >
          <option value="">Select Resource</option>
          {resources.map((res) => (
            <option key={res._id} value={res._id}>
              {res.name} ({res.type})
            </option>
          ))}
        </select>
      </div>

      {reportData && (
        <>
          <div className="alert alert-info">
            <strong>Total Approved Bookings:</strong>{" "}
            {reportData.totalBookings}
          </div>

          <table className="table table-bordered table-striped text-center align-middle">
            <thead className="table-dark">
              <tr>
                <th>Unit</th>
                <th>Booked From</th>
                <th>Booked Till</th>
                <th>Booked By</th>
                <th>Approved By</th>
              </tr>
            </thead>

            <tbody>
              {reportData.bookings.map((b) => (
                <tr key={b._id}>
                  <td>
                    {b.resource?.name}-{b.unitNumber}
                  </td>

                  <td>
                    {new Date(b.startDate).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    {b.startTime}
                  </td>

                  <td>
                    {new Date(b.endDate).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    {b.endTime}
                  </td>

                  <td>{b.user?.name}</td>

                  <td>
                    {b.approvedBy
                      ? b.approvedBy.name
                      : "Self"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

export default Reports;