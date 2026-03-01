import { useEffect, useState } from "react";
import API from "./api";

function Maintenance() {
  const user = JSON.parse(localStorage.getItem("user"));
  const token = user?.token;

  const [resources, setResources] = useState([]);
  const [resourceId, setResourceId] = useState("");
  const [unitNumber, setUnitNumber] = useState("");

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

  useEffect(() => {
    fetchResources();
  }, []);

  const addMaintenance = async () => {
    if (!resourceId || !unitNumber) {
      alert("Select resource and unit number");
      return;
    }

    try {
      await API.put(
        "/maintenance/add",
        { resourceId, unitNumber: Number(unitNumber) },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setUnitNumber("");
      fetchResources();
    } catch (error) {
      alert("Failed to add maintenance");
    }
  };

  const removeMaintenance = async (resId, unit) => {
    try {
      await API.put(
        "/maintenance/remove",
        { resourceId: resId, unitNumber: unit },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      fetchResources();
    } catch (error) {
      alert("Failed to remove");
    }
  };

  const totalMaintenance = resources.reduce(
    (count, r) => count + (r.maintenanceUnits?.length || 0),
    0
  );

  return (
    <div className="container mt-4">

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold">Maintenance Dashboard</h3>
        <span className="badge bg-danger fs-6">
          {totalMaintenance} Units Under Maintenance
        </span>
      </div>

      {/* Add Maintenance Card */}
      <div className="card border-0 shadow-sm mb-4" style={{ maxWidth: "400px" }}>
        <div className="card-body">
          <h6 className="fw-semibold mb-3">Add Unit to Maintenance</h6>

          <select
            className="form-select mb-3"
            value={resourceId}
            onChange={(e) => setResourceId(e.target.value)}
          >
            <option value="">Select Resource</option>
            {resources.map((r) => (
              <option key={r._id} value={r._id}>
                {r.name} (Total: {r.totalQuantity})
              </option>
            ))}
          </select>

          <input
            type="number"
            className="form-control mb-3"
            placeholder="Enter Unit Number"
            value={unitNumber}
            onChange={(e) => setUnitNumber(e.target.value)}
          />

          <button
            className="btn btn-warning w-100"
            onClick={addMaintenance}
          >
            Add to Maintenance
          </button>
        </div>
      </div>

      {/* Maintenance Table */}
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <h5 className="fw-semibold mb-3">Active Maintenance Units</h5>

          <div className="table-responsive">
            <table className="table table-hover align-middle text-center">
              <thead className="table-light">
                <tr>
                  <th>Resource</th>
                  <th>Unit</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {resources.map((r) =>
                  r.maintenanceUnits?.map((unit) => (
                    <tr key={`${r._id}-${unit}`}>
                      <td className="fw-medium">{r.name}</td>
                      <td>
                        <span className="badge bg-secondary">
                          {r.name}-{unit}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() =>
                            removeMaintenance(r._id, unit)
                          }
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalMaintenance === 0 && (
            <div className="text-center text-muted py-4">
              No units are currently under maintenance
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Maintenance;