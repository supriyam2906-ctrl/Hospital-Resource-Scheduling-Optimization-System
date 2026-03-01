const express = require("express");
const jwt = require("jsonwebtoken");
const { User, Resource, Booking } = require("./models");
const { protect } = require("./authMiddleware");

const router = express.Router();

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

/* ================= AUTH ================= */

router.post("/register", async (req, res) => {
  const { name, email, password, role } = req.body;

  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ message: "User exists" });

  const user = await User.create({ name, email, password, role });

  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token: generateToken(user._id),
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user || user.password !== password)
    return res.status(401).json({ message: "Invalid credentials" });

  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token: generateToken(user._id),
  });
});

/* ================= RESOURCES ================= */

router.get("/resources", protect, async (req, res) => {
  const resources = await Resource.find();
  res.json(resources);
});

router.post("/resources", protect, async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Admin only" });

  const resource = await Resource.create(req.body);
  res.json(resource);
});

/* ================= BOOKINGS ================= */

router.post("/bookings", protect, async (req, res) => {
  try {
    const { resourceId, startDate, startTime, endDate, endTime } = req.body;

    const now = new Date();

    // Build datetime objects
    const [sy, sm, sd] = startDate.split("-").map(Number);
    const [sh, smin] = startTime.split(":").map(Number);
    const [ey, em, ed] = endDate.split("-").map(Number);
    const [eh, emin] = endTime.split(":").map(Number);

    const bookingStart = new Date(sy, sm - 1, sd, sh, smin);
    const bookingEnd = new Date(ey, em - 1, ed, eh, emin);

    if (bookingStart <= now)
      return res.status(400).json({ message: "Cannot book past date/time" });

    if (bookingEnd <= bookingStart)
      return res.status(400).json({ message: "End must be after start" });

    const resource = await Resource.findById(resourceId);
    if (!resource)
      return res.status(404).json({ message: "Resource not found" });

    // 🔥 Get overlapping APPROVED bookings
    // Get all approved + pending bookings for this resource
const existingBookings = await Booking.find({
  resource: resourceId,
  status: { $in: ["approved", "pending"] }
});

// Filter overlapping in JavaScript (safer)
const overlapping = existingBookings.filter(b => {

  const existingStart = new Date(
    `${b.startDate}T${b.startTime}:00`
  );

  const existingEnd = new Date(
    `${b.endDate}T${b.endTime}:00`
  );

  return (
    existingStart < bookingEnd &&
    existingEnd > bookingStart
  );
});
    // 🔥 Find used unit numbers
    const usedUnits = overlapping.map(b => b.unitNumber);

    let assignedUnit = null;

    for (let i = 1; i <= resource.totalQuantity; i++) {

        // ❌ Skip if already booked
        if (usedUnits.includes(i)) continue;

        // ❌ Skip if under maintenance
        if (resource.maintenanceUnits.includes(i)) continue;

        assignedUnit = i;
        break;
    }

    if (!assignedUnit) {
      return res.status(400).json({ message: "No slots available" });
    }

    // 🔥 Approval logic
    let bookingStatus = "approved";

    if (resource.isCritical && req.user.role === "staff") {
      bookingStatus = "pending";
    }

    const booking = await Booking.create({
      resource: resourceId,
      user: req.user._id,
      startDate,
      startTime,
      endDate,
      endTime,
      unitNumber: assignedUnit,
      status: bookingStatus,
    });

    res.status(201).json(booking);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Booking failed" });
  }
});

/* ================= APPROVAL ================= */

router.put("/bookings/:id/approve", protect, async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Admin only" });

  const booking = await Booking.findById(req.params.id);
  if (!booking)
    return res.status(404).json({ message: "Booking not found" });

  booking.status = "approved";
  booking.approvedBy = req.user._id;

  await booking.save();

  res.json({ message: "Booking approved" });
});

router.put("/bookings/:id/reject", protect, async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Admin only" });

  const booking = await Booking.findById(req.params.id);
  if (!booking)
    return res.status(404).json({ message: "Booking not found" });

  booking.status = "rejected";
  booking.approvedBy = req.user._id;

  await booking.save();

  res.json({ message: "Booking rejected" });
});

router.get("/bookings", protect, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("resource")
      .populate("user", "name")
      .populate("approvedBy", "name"); // optional

    res.json(bookings);

  } catch (error) {
    res.status(500).json({ message: "Failed to fetch bookings" });
  }
});
/* ================= REPORT ================= */

router.get("/reports", protect, async (req, res) => {
  const { resourceId } = req.query;

  if (!resourceId)
    return res.json({ totalBookings: 0, bookings: [] });

  const bookings = await Booking.find({
    resource: resourceId,
    status: "approved"
  })
    .populate("resource")
    .populate("user", "name")
    .populate("approvedBy", "name");

  res.json({
    totalBookings: bookings.length,
    bookings,
  });
});

/* ================= MY REQUESTS ================= */

router.get("/my-requests", protect, async (req, res) => {
  const bookings = await Booking.find({
    user: req.user._id
  })
    .populate("resource")
    .populate("approvedBy", "name");

  res.json(bookings);
});

// ================= MAINTENANCE =================

// Add unit to maintenance
router.put("/maintenance/add", protect, async (req, res) => {
  try {
    if (req.user.role !== "admin")
      return res.status(403).json({ message: "Admin only" });

    const { resourceId, unitNumber } = req.body;

    const resource = await Resource.findById(resourceId);

    if (!resource)
      return res.status(404).json({ message: "Resource not found" });

    // 🔥 VALIDATION 1: Check unit within range
    if (unitNumber < 1 || unitNumber > resource.totalQuantity) {
      return res.status(400).json({
        message: `Only ${resource.totalQuantity} units available for this resource`,
      });
    }

    // 🔥 VALIDATION 2: Prevent duplicate maintenance
    if (resource.maintenanceUnits.includes(unitNumber)) {
      return res.status(400).json({
        message: "Unit already under maintenance",
      });
    }

    resource.maintenanceUnits.push(unitNumber);
    await resource.save();

    res.json({ message: "Unit added to maintenance" });

  } catch (error) {
    res.status(500).json({ message: "Maintenance failed" });
  }
});

// Remove unit from maintenance
router.put("/maintenance/remove", protect, async (req, res) => {
  try {
    if (req.user.role !== "admin")
      return res.status(403).json({ message: "Admin only" });

    const { resourceId, unitNumber } = req.body;

    const resource = await Resource.findById(resourceId);

    resource.maintenanceUnits =
      resource.maintenanceUnits.filter(u => u !== unitNumber);

    await resource.save();

    res.json({ message: "Unit removed from maintenance" });

  } catch (error) {
    res.status(500).json({ message: "Remove failed" });
  }
});

module.exports = router;