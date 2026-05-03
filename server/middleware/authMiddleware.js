import jwt from "jsonwebtoken";

// ================= PROTECT =================
export const protect = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header) return res.status(401).json("No token");

  const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      userId: decoded.userId,
      role: decoded.role
    };
    next();
  } catch {
    res.status(401).json("Invalid token");
  }
};

// ================= ADMIN ONLY =================
export const adminOnly = (req, res, next) => {
  try {
    // ✅ ensure user exists
    if (!req.user) {
      return res.status(401).json("Not authenticated ❌");
    }

    // ✅ check role
    if (req.user.role !== "admin") {
      return res.status(403).json("Admin only ❌");
    }

    next();

  } catch (err) {
    console.error("ADMIN CHECK ERROR:", err);
    return res.status(500).json("Server error ❌");
  }
};