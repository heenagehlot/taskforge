import mongoose from "mongoose";

export function notFound(req, res) {
  res.status(404).json({ success: false, message: "Route not found" });
}

export function errorHandler(error, req, res, next) {
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({ success: false, message: "Invalid JSON" });
  }
  if (error instanceof mongoose.Error.ValidationError) {
    const message = Object.values(error.errors)[0]?.message || "Validation failed";
    return res.status(400).json({ success: false, message });
  }
  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ success: false, message: "Invalid task ID" });
  }
  if (error.status === 400) {
    return res.status(400).json({ success: false, message: error.message });
  }
  console.error(error.message);
  return res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === "development"
      ? "Internal server error"
      : "Internal server error"
  });
}
