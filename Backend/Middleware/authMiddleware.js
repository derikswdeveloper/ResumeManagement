

// const jwt = require("jsonwebtoken");

// const JWT_SECRET = process.env.JWT_SECRET;
// if (!JWT_SECRET) {
//   console.error("❌ JWT_SECRET is not defined in environment variables!");
//   process.exit(1);
// }

// const authMiddleware = (req, res, next) => {
//   try { 
//     // Check for Authorization header
//     const authHeader = req.headers["authorization"];
//     if (!authHeader) {
//       return res.status(401).json({ success: false, message: "Authorization header missing" });
//     }

//     // Must be in format: Bearer <token>
//     const parts = authHeader.split(" ");
//     if (parts.length !== 2 || parts[0] !== "Bearer") {
//       return res.status(401).json({ success: false, message: "Invalid Authorization format. Use Bearer <token>" });
//     }

//     const token = parts[1];

//     // Verify token
//     const decoded = jwt.verify(token, JWT_SECRET);

//     // ✅ Extra check: calculate minutes since login
//     const loginDate = new Date(decoded.loginDate); // you stored this when generating token
//     const now = new Date();
//     const diffMinutes = (now - loginDate) / (1000 * 60);

//     if (diffMinutes > 30) {
//       return res.status(401).json({ success: false, message: "Session expired. Please login again." });
//     }

//     req.user = decoded; // attach decoded payload to request
//     next();
//   } catch (error) {
//     console.error(" Token verification failed:", error.message);
//     return res.status(403).json({ success: false, message: "Invalid or expired token" });
//   }
// };

// module.exports = authMiddleware;


const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  console.error("JWT_SECRET is not defined in environment variables");
  process.exit(1);
}

const authMiddleware = async (req, res, next) => {
  try {
    // Authorization Header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Authorization header missing",
      });
    }

    // Bearer Token Check
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Invalid authorization format",
      });
    }

    // Extract Token
    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access token missing",
      });
    }

    // Verify Token
    const decoded = jwt.verify(token, JWT_SECRET);

    // Attach User
    req.user = decoded;

    next();
  } catch (error) {
    console.error("JWT Verification Error:", error.message);

    // Expired Token
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please login again.",
      });
    }

    // Invalid Token
    return res.status(401).json({
      success: false,
      message: "Invalid token",
    });
  }
};

module.exports = authMiddleware;

