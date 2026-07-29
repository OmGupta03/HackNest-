const errorMiddleware = (err, req, res, next) => {
  console.error(err.stack);

  // Mongoose validation errors (bad enum values, missing required fields, etc.)
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: messages.join(', ') });
  }

  // Mongoose bad ObjectId (malformed :id in a route param)
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid ID format' });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Server error',
  });
};

module.exports = errorMiddleware;
