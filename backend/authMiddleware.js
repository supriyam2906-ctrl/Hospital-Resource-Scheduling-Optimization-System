const jwt = require("jsonwebtoken");
const { User } = require("./models");

const protect = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) return res.status(401).json({ message: "No token" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);

    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
};

module.exports = { protect };