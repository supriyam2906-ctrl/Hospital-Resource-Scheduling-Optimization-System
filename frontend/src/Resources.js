import { useEffect, useState } from "react";
import API from "./api";

function Resources() {
  const user = JSON.parse(localStorage.getItem("user"));
  const token = user?.token;

  const [resources, setResources] = useState([]);
  const [form, setForm] = useState({
    name: "",
    type: "",
    totalQuantity: "",
    isCritical: false
  });

  const fetchResources = async () => {
    const res = await API.get("/resources", {
      headers: { Authorization: `Bearer ${token}` }
    });
    setResources(res.data);
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await API.post(
      "/resources",
      form,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    alert("Resource Added ✅");

    setForm({
      name: "",
      type: "",
      totalQuantity: "",
      isCritical: false
    });

    fetchResources();
  };

  return (
    <div className="container mt-4">
      <h3>Resources</h3>

      {user.role === "admin" && (
        <form onSubmit={handleSubmit} className="mt-3 mb-4">

          <input
            className="form-control mb-2"
            placeholder="Resource Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            className="form-control mb-2"
            placeholder="Type (ICU / Bed / OT)"
            name="type"
            value={form.type}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            className="form-control mb-2"
            placeholder="Total Quantity"
            name="totalQuantity"
            value={form.totalQuantity}
            onChange={handleChange}
            required
          />

          {/* 🔥 Critical Section Option */}
          <div className="form-check mb-3">
            <input
              type="checkbox"
              className="form-check-input"
              name="isCritical"
              checked={form.isCritical}
              onChange={handleChange}
            />
            <label className="form-check-label">
              Is Critical Section?
            </label>
          </div>

          <button className="btn btn-primary w-100">
            Add Resource
          </button>
        </form>
      )}

      <table className="table table-bordered text-center">
        <thead className="table-dark">
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Total</th>
            <th>Critical</th>
          </tr>
        </thead>
        <tbody>
          {resources.map((r) => (
            <tr key={r._id}>
              <td>{r.name}</td>
              <td>{r.type}</td>
              <td>{r.totalQuantity}</td>
              <td>
                {r.isCritical ? (
                  <span className="badge bg-danger">Critical</span>
                ) : (
                  <span className="badge bg-success">Normal</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

    </div>
  );
}

export default Resources;