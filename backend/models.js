const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, default: "staff" }
});

const resourceSchema = new mongoose.Schema({
  name: String,
  type: String,
  totalQuantity: Number,
  isCritical: { type: Boolean, default: false },

  maintenanceUnits: {
  type: [Number],
  default: []
}
});

const bookingSchema = new mongoose.Schema({
  resource: { type: mongoose.Schema.Types.ObjectId, ref: "Resource" },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

  startDate: String,
  startTime: String,
  endDate: String,
  endTime: String,

  unitNumber: Number,

  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "approved"
  },

  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  }
});

const User = mongoose.model("User", userSchema);
const Resource = mongoose.model("Resource", resourceSchema);
const Booking = mongoose.model("Booking", bookingSchema);

module.exports = { User, Resource, Booking };