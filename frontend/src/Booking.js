import { useEffect, useState } from "react";
import API from "./api";

function Booking() {
  const user = JSON.parse(localStorage.getItem("user"));
  const token = user?.token;

  const [resources, setResources] = useState([]);
  const [form, setForm] = useState({
    resourceId: "",
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: "",
  });

  // Load resources
  const fetchResources = async () => {
    try {
      const res = await API.get("/resources", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setResources(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post(
          "/bookings",
          {
            resourceId: form.resourceId,
            startDate: form.startDate,
            startTime: form.startTime,
            endDate: form.endDate,
            endTime: form.endTime,
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        // 🔥 Show message based on status
        if (res.data.status === "pending") {
          alert("Request has been sent to admin for approval ⏳");
        } else {
          alert("Booking successful ✅");
        }

      setForm({
        resourceId: "",
        startDate: "",
        startTime: "",
        endDate: "",
        endTime: "",
      });

    } catch (err) {
      alert(err.response?.data?.message || "Booking failed ❌");
    }
  };

  return (
    <div className="container mt-4">
      <h3>Book Resource</h3>

      <form onSubmit={handleSubmit} className="mt-3">

        {/* Resource */}
        <div className="mb-3">
          <label>Resource</label>
          <select
            className="form-control"
            name="resourceId"
            value={form.resourceId}
            onChange={handleChange}
            required
          >
            <option value="">Select Resource</option>
            {resources.map((res) => (
              <option key={res._id} value={res._id}>
                {res.name} ({res.type})
              </option>
            ))}
          </select>
        </div>

        {/* Start Date */}
        <div className="mb-3">
          <label>Start Date</label>
          <input
            type="date"
            className="form-control"
            name="startDate"
            value={form.startDate}
            onChange={handleChange}
            required
          />
        </div>

        {/* Start Time */}
        <div className="mb-3">
          <label>Start Time</label>
          <input
            type="time"
            className="form-control"
            name="startTime"
            value={form.startTime}
            onChange={handleChange}
            required
          />
        </div>

        {/* End Date */}
        <div className="mb-3">
          <label>End Date</label>
          <input
            type="date"
            className="form-control"
            name="endDate"
            value={form.endDate}
            onChange={handleChange}
            required
          />
        </div>

        {/* End Time */}
        <div className="mb-3">
          <label>End Time</label>
          <input
            type="time"
            className="form-control"
            name="endTime"
            value={form.endTime}
            onChange={handleChange}
            required
          />
        </div>

        <button className="btn btn-success w-100">
          Book Resource
        </button>

      </form>
    </div>
  );
}

export default Booking;