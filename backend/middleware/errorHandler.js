export class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(err, req, res, _next) {
  const status = err.statusCode || (err.name === 'ValidationError' ? 400 : err.code === 11000 ? 409 : 500);

  if (status >= 500) {
    console.error('[Server Error]', err);
  }

  let message = err.message || 'Internal server error';
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'record';
    message = `Duplicate value for ${field}`;
  }

  res.status(status).json({
    error: message,
    ...(err.details ? { details: err.details } : {})
  });
}
