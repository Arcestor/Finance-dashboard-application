// Handles requests that do not match any route.
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

// Global error handler. Keep this at the bottom of app.js.
const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : err.statusCode || 500;

  res.status(statusCode).json({
    message: err.message || 'Server error',
  });
};

module.exports = {
  notFound,
  errorHandler,
};
