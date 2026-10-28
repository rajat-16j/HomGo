
import jwt from "jsonwebtoken";

export const requirePainter = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      success: false,
      message: "Authentication is not configured.",
    });
  }

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Painter authentication required.",
    });
  }

  try {
    const token = authHeader.slice(7).trim();
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (
      !decoded ||
      decoded.role !== "painter" ||
      !decoded.painterId
    ) {
      return res.status(403).json({
        success: false,
        message: "Painter access required.",
      });
    }

    req.painter = {
      painterId: decoded.painterId,
      email: decoded.email,
      role: decoded.role,
    };

    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message:
        error.name === "TokenExpiredError"
          ? "Painter session expired. Please log in again."
          : "Invalid painter token. Please log in again.",
    });
  }
};
