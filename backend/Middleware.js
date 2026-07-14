import jwt from "jsonwebtoken";

export const authMiddleware = (req, res, next) => {
  try {
    const authorizationHeader = req.headers.authorization;

    if (
      !authorizationHeader ||
      !authorizationHeader.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        error: "Authentication required",
        message: "Please login to continue",
      });
    }

    const token = authorizationHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        error: "Authentication token is missing",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    if (
      decoded.user_id === undefined ||
      decoded.user_id === null
    ) {
      return res.status(401).json({
        error: "Invalid authentication token",
      });
    }

    req.user = decoded;
    next();
  } catch (error) {
    console.error(
      "Authentication error:",
      error.message
    );

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        error: "Authentication token expired",
        message: "Please login again",
      });
    }

    return res.status(401).json({
      error: "Token is not valid",
      message:
        "Your session has expired. Please login again.",
    });
  }
};

export const adminMiddleware = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      error: "Authentication required",
    });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({
      error: "Admin access required",
    });
  }

  next();
};

export default authMiddleware;