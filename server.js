import dns from 'node:dns';
dns.setServers(['1.1.1.1', '8.8.8.8']);
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hospital_db';
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

// --- Middleware ---

// Global Request Logger - Log EVERYTHING to see what's happening
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} (Accept: ${req.headers.accept})`);
  next();
});

app.use(cors());
app.use(express.json());

const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Unauthorized' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

const isAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  next();
};

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'doctor', 'staff'], default: 'staff' },
});

const resourceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true },
  isCritical: { type: Boolean, default: false },
  status: { type: String, enum: ['available', 'maintenance', 'blocked'], default: 'available' },
  description: String,
  totalQuantity: { type: Number, default: 1 },
  maintenanceUnits: { type: [Number], default: [] },
});

const bookingSchema = new mongoose.Schema({
  resource: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startDate: { type: String, required: true },
  startTime: { type: String, required: true },
  endDate: { type: String, required: true },
  endTime: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'completed'], default: 'pending' },
  purpose: String,
  patientId: String,
  priority: { type: String, enum: ['Routine', 'Urgent', 'Emergency'], default: 'Routine' },
  department: String,
  unitNumber: { type: Number, default: 1 },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  hasConflict: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model('User', userSchema);
const Resource = mongoose.model('Resource', resourceSchema);
const Booking = mongoose.model('Booking', bookingSchema);

// --- Helper function ---
function parseBookingDate(dateStr, timeStr) {
  if (!dateStr || !timeStr) return null;
  const dt = new Date(`${dateStr}T${timeStr}`);
  return isNaN(dt.getTime()) ? null : dt;
}

// --- API Routes ---
const apiRouter = express.Router();

// Mount API Router at top level
app.use('/api', apiRouter);

// API 404 handler - MUST be before Vite
app.all('/api/*', (req, res) => {
  console.log(`API 404 Catch-all: ${req.method} ${req.url}`);
  res.status(404).json({ 
    error: "Not Found",
    message: `API route ${req.method} ${req.url} not found on this server.`,
    requestedUrl: req.url,
    method: req.method,
    timestamp: new Date().toISOString()
  });
});

// Root level ping for absolute sanity check
app.get('/ping', (req, res) => {
  console.log('Root ping hit');
  res.json({ pong: true, location: 'root' });
});

// Test route at the root level to see if Express is even working
app.get('/test-express', (req, res) => {
  console.log('Test express route hit');
  res.json({ ok: true, message: 'Express is working' });
});

apiRouter.get('/ping', (req, res) => {
  console.log('API ping hit');
  res.json({ pong: true, location: 'api' });
});

// Health Check
apiRouter.get('/health', (req, res) => {
  console.log('Health check hit');
  res.json({ 
    status: 'ok', 
    timestamp: new Date(), 
    env: process.env.NODE_ENV,
    mongo: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Debug Routes
apiRouter.get('/debug/routes', (req, res) => {
  const routes = [];
  apiRouter.stack.forEach((middleware) => {
    if (middleware.route) {
      routes.push(`${Object.keys(middleware.route.methods).join(',').toUpperCase()} ${middleware.route.path}`);
    }
  });
  res.json(routes);
});

// Seed Route Removed per user request
// apiRouter.post('/seed', authenticate, isAdmin, async (req, res) => { ... });

// Auth
apiRouter.post('/auth/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword, role });
    await user.save();
    res.status(201).json({ message: 'User registered' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

apiRouter.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user._id, role: user.role, name: user.name }, JWT_SECRET);
    res.json({ token, user: { id: user._id, name: user.name, role: user.role, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Resources
apiRouter.get('/resources', authenticate, async (req, res) => {
  try {
    const { startDate, startTime, endDate, endTime } = req.query;
    let resources = await Resource.find();

    if (startDate && startTime && endDate && endTime) {
      const start = parseBookingDate(startDate, startTime);
      const end = parseBookingDate(endDate, endTime);
      if (!start || !end) return res.status(400).json({ message: 'Invalid start or end date/time' });

      // Get all active bookings
      const activeBookings = await Booking.find({
        status: { $in: ['approved', 'pending'] },
      });

      resources = resources.map(res => {
        const resourceObj = res.toObject();
        const totalUnits = Number(res.totalQuantity) || 1;
        const maintenanceUnits = res.maintenanceUnits || [];
        
        // Find which units are booked for this resource in this time slot
        const bookedUnits = new Set();
        activeBookings.forEach(b => {
          if (b.resource && b.resource.toString() === res._id.toString()) {
            const unitNum = Number(b.unitNumber || 1);
            // Only count as "booked" if it's NOT currently in maintenance
            if (!maintenanceUnits.some(mu => Number(mu) === unitNum)) {
              const bStart = parseBookingDate(b.startDate, b.startTime);
              const bEnd = parseBookingDate(b.endDate, b.endTime);
              if (bStart && bEnd && bStart < end && bEnd > start) {
                bookedUnits.add(unitNum);
              }
            }
          }
        });

        // A resource is busy only if all available units are booked
        const availableUnitsCount = totalUnits - maintenanceUnits.length;
        if (bookedUnits.size >= availableUnitsCount) {
          resourceObj.isBusy = true;
        }
        
        // Add extra info for the UI
        resourceObj.availableUnitsCount = Math.max(0, availableUnitsCount - bookedUnits.size);
        resourceObj.totalAvailableUnits = availableUnitsCount;
        
        return resourceObj;
      });
    }

    res.json(resources);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

apiRouter.post('/resources', authenticate, isAdmin, async (req, res) => {
  try {
    const { totalQuantity, maintenanceUnits } = req.body;
    
    if (maintenanceUnits && Array.isArray(maintenanceUnits)) {
      if (maintenanceUnits.length > (totalQuantity || 1)) {
        return res.status(400).json({ message: `Maintenance units (${maintenanceUnits.length}) cannot exceed total quantity (${totalQuantity || 1})` });
      }
      const invalidUnits = maintenanceUnits.filter(u => u < 1 || u > (totalQuantity || 1));
      if (invalidUnits.length > 0) {
        return res.status(400).json({ message: `Invalid unit IDs: ${invalidUnits.join(', ')}. Must be between 1 and ${totalQuantity || 1}` });
      }
    }

    const resource = new Resource(req.body);
    await resource.save();
    res.status(201).json(resource);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

apiRouter.put('/resources/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const { totalQuantity, maintenanceUnits } = req.body;

    if (maintenanceUnits && Array.isArray(maintenanceUnits)) {
      if (maintenanceUnits.length > (totalQuantity || 1)) {
        return res.status(400).json({ message: `Maintenance units (${maintenanceUnits.length}) cannot exceed total quantity (${totalQuantity || 1})` });
      }
      const invalidUnits = maintenanceUnits.filter(u => u < 1 || u > (totalQuantity || 1));
      if (invalidUnits.length > 0) {
        return res.status(400).json({ message: `Invalid unit IDs: ${invalidUnits.join(', ')}. Must be between 1 and ${totalQuantity || 1}` });
      }
    }

    const resource = await Resource.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(resource);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

apiRouter.delete('/resources/:id', authenticate, isAdmin, async (req, res) => {
  try {
    await Resource.findByIdAndDelete(req.params.id);
    res.json({ message: 'Resource deleted' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Bookings
apiRouter.get('/bookings', authenticate, async (req, res) => {
  try {
    let query = {};
    if (req.user?.role !== 'admin') {
      query = { user: req.user?.id };
    }
    const bookings = await Booking.find(query).populate('resource').populate('user', 'name email');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

apiRouter.get('/bookings/pending', authenticate, isAdmin, async (req, res) => {
  try {
    const bookings = await Booking.find({ status: 'pending' }).populate('resource').populate('user', 'name email role');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

apiRouter.get('/bookings/history', authenticate, isAdmin, async (req, res) => {
  try {
    const bookings = await Booking.find({ status: { $ne: 'pending' } })
      .populate('resource')
      .populate('user', 'name email role')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

apiRouter.post('/bookings', authenticate, async (req, res) => {
  try {
    const { resource: resourceId, startDate, startTime, endDate, endTime, purpose, priority, patientId, department } = req.body;

    const start = parseBookingDate(startDate, startTime);
    const end = parseBookingDate(endDate, endTime);
    const now = new Date();

    if (!start || !end) return res.status(400).json({ message: 'Invalid start or end date/time' });

    if (start < now) {
      return res.status(400).json({ message: 'Cannot book a slot in the past. Please select a current or future date and time.' });
    }

    if (end <= start) {
      if (endDate < startDate) {
        return res.status(400).json({ message: 'Booking failed: End date cannot be earlier than the start date.' });
      } else {
        return res.status(400).json({ message: 'Booking failed: End time must be after the start time for the selected period.' });
      }
    }

    const resource = await Resource.findById(resourceId);
    if (!resource) return res.status(404).json({ message: 'Resource not found' });

    const totalUnits = Number(resource.totalQuantity) || 1;
    let availableUnit = null;
    
    let unitConflicts = {};

    // Fetch all active bookings for this resource once to avoid multiple queries in the loop
    const allResourceBookings = await Booking.find({
      resource: resourceId,
      status: { $in: ['approved', 'pending'] }
    });

    const maintenanceUnits = resource.maintenanceUnits || [];

    // Check each unit for availability
    for (let u = 1; u <= totalUnits; u++) {
      // Skip units in maintenance (be defensive with types)
      const isInMaintenance = (resource.maintenanceUnits || []).some(mu => Number(mu) === u);
      if (isInMaintenance) continue;

      // Filter bookings for this specific unit
      const unitBookings = allResourceBookings.filter(b => {
        const bUnit = Number(b.unitNumber || 1);
        return bUnit === u;
      });
      
      unitConflicts[u] = unitBookings;

      const overlap = unitBookings.find(b => {
        const bStart = parseBookingDate(b.startDate, b.startTime);
        const bEnd = parseBookingDate(b.endDate, b.endTime);
        if (!bStart || !bEnd) return false;
        return (bStart < end && bEnd > start);
      });

      if (!overlap) {
        availableUnit = u;
        break; // Found an available unit!
      } else {
        // Track which unit becomes available soonest for suggestions
        const overlappingBookings = unitBookings.filter(b => {
          const bStart = parseBookingDate(b.startDate, b.startTime);
          const bEnd = parseBookingDate(b.endDate, b.endTime);
          return (bStart < end && bEnd > start);
        });

        const overlappingEndTimes = overlappingBookings
          .map(b => parseBookingDate(b.endDate, b.endTime))
          .filter(d => d !== null);
        
        if (overlappingEndTimes.length > 0) {
          const latestEndForThisUnit = new Date(Math.max(...overlappingEndTimes));
          
          
        }
      }
    }

    if (availableUnit) {
      // If it's a critical resource, it must be pending for admin approval
      // If not critical, it's automatically approved
      let status = resource.isCritical ? 'pending' : 'approved';

      const booking = new Booking({
        resource: resourceId,
        user: req.user?.id,
        startDate,
        startTime,
        endDate,
        endTime,
        purpose,
        patientId,
        priority,
        department,
        unitNumber: availableUnit,
        status
      });

      await booking.save();
      return res.status(201).json(booking);
    }

    // No unit available - Generate suggestions for the "best" unit (one available soonest)
    const duration = end.getTime() - start.getTime();
    

    // Find the specific booking that conflicts with the user's request for the "best" unit
    

    const formatLocal = (date) => {
      const d = new Date(date.getTime() - (date.getTimezoneOffset() * 60000));
      const iso = d.toISOString();
      return {
        date: iso.split('T')[0],
        time: iso.split('T')[1].substring(0, 5)
      };
    };

    // =========================
// FIXED SLOT FINDER
// =========================
const findSlots = (startTime, duration, direction, count, unitBookings) => {
  const slots = [];
  let pointer = new Date(startTime);
  let iterations = 0;

  while (slots.length < count && iterations < 50) {
    iterations++;

    let candidateStart, candidateEnd;

    if (direction === 'next') {
      candidateStart = new Date(pointer);
      candidateEnd = new Date(candidateStart.getTime() + duration);
    } else {
      candidateEnd = new Date(pointer);
      candidateStart = new Date(candidateEnd.getTime() - duration);
    }

    if (direction === 'prev' && candidateStart < now) break;

    const conflict = unitBookings.find(b => {
      const bStart = parseBookingDate(b.startDate, b.startTime);
      const bEnd = parseBookingDate(b.endDate, b.endTime);
      if (!bStart || !bEnd) return false;
      return (bStart < candidateEnd && bEnd > candidateStart);
    });

    if (!conflict) {
      const s = formatLocal(candidateStart);
      const e = formatLocal(candidateEnd);

      slots.push({
        startDate: s.date,
        startTime: s.time,
        endDate: e.date,
        endTime: e.time
      });

      pointer = direction === 'next'
        ? new Date(candidateEnd)
        : new Date(candidateStart);

    } else {
      if (direction === 'next') {
        const conflictEnd = parseBookingDate(conflict.endDate, conflict.endTime);
        pointer = new Date(conflictEnd);
      } else {
        const conflictStart = parseBookingDate(conflict.startDate, conflict.startTime);
        pointer = new Date(conflictStart);
      }
    }
  }

  return slots;
};

// =========================
// BEST SLOT ACROSS ALL UNITS
// =========================
const findBestSlotsAllUnits = (direction, count) => {
  let results = [];

  for (let u = 1; u <= totalUnits; u++) {

    if ((resource.maintenanceUnits || []).some(mu => Number(mu) === u)) continue;

    const unitBookings = unitConflicts[u] || [];

    const slots = findSlots(start, duration, direction, count, unitBookings)
      .map(s => ({
        ...s,
        unitNumber: u
      }));

    results.push(...slots);
  }

  if (direction === 'next') {
    results.sort((a, b) =>
      new Date(`${a.startDate}T${a.startTime}`) -
      new Date(`${b.startDate}T${b.startTime}`)
    );
  } else {
    results.sort((a, b) =>
      new Date(`${b.endDate}T${b.endTime}`) -
      new Date(`${a.endDate}T${a.endTime}`)
    );
  }

  return results.slice(0, count);
};

// =========================
// FINAL SUGGESTIONS (ONLY 1 BEST)
// =========================
const suggestions = {
  next: findBestSlotsAllUnits('next', 1),
  prev: priority === 'Emergency' ? [] : findBestSlotsAllUnits('prev', 1)
};

    const durationHours = (duration / (1000 * 60 * 60)).toFixed(1);
    const durationMsg = durationHours >= 24 
      ? `${(durationHours / 24).toFixed(1)} days` 
      : `${durationHours} hours`;

    let conflictDetail = '';
      

    return res.status(409).json({
      message: `Schedule Conflict Detected. This resource is already fully booked for the requested period of ${durationMsg}${conflictDetail}.`,
      suggestions,
      resourceName: resource.name
    });

  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

apiRouter.patch('/bookings/:id/status', authenticate, isAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(req.params.id, { 
      status,
      approvedBy: req.user?.id
    }, { new: true });
    res.json(booking);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Stats
apiRouter.get('/stats/utilization', authenticate, isAdmin, async (req, res) => {
  try {
    const allBookings = await Booking.find({ status: 'approved' });
    
    // Manual aggregation since dates are strings
    const statsMap = {};
    
    for (const b of allBookings) {
      const start = parseBookingDate(b.startDate, b.startTime);
      const end = parseBookingDate(b.endDate, b.endTime);
      if (!start || !end) continue;
      const hours = (end - start) / 3600000;
      
      if (!b.resource) continue;
      const resId = b.resource.toString();
      if (!statsMap[resId]) {
        statsMap[resId] = { totalHours: 0, count: 0 };
      }
      statsMap[resId].totalHours += hours;
      statsMap[resId].count += 1;
    }
    
    const stats = [];
    for (const resId in statsMap) {
      const resource = await Resource.findById(resId);
      if (resource) {
        stats.push({
          _id: resId,
          totalHours: statsMap[resId].totalHours,
          count: statsMap[resId].count,
          resource
        });
      }
    }
    
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

apiRouter.get('/stats/type-distribution', authenticate, isAdmin, async (req, res) => {
  try {
    const stats = await Resource.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      }
    ]);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

apiRouter.get('/stats/booking-status', authenticate, isAdmin, async (req, res) => {
  try {
    const stats = await Booking.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

apiRouter.get('/stats/peak-usage', authenticate, isAdmin, async (req, res) => {
  try {
    const allBookings = await Booking.find({ status: 'approved' });
    const hourCounts = {};
    
    for (const b of allBookings) {
      const start = parseBookingDate(b.startDate, b.startTime);
      if (!start) continue;
      const hour = start.getHours();
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    }
    
    const stats = Object.keys(hourCounts).map(hour => ({
      _id: parseInt(hour),
      count: hourCounts[hour]
    })).sort((a, b) => a._id - b._id);
    
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// JSON 404 for API - use .all to be more explicit
// (moved inside startServer)

// --- Vite Integration ---

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  mongoose.connect(MONGODB_URI)
    .then(() => {
      console.log('Connected to MongoDB');
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on http://localhost:${PORT}`);
      });
    })
    .catch(err => {
      console.error('MongoDB connection error:', err);
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on http://localhost:${PORT} (MongoDB failed)`);
      });
    });
}

startServer();