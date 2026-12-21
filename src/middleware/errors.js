function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(error, _req, res, _next) {
  const status = error.statusCode || (error.code === 'LIMIT_FILE_SIZE' ? 400 : 500);
  const message = status === 500 ? 'Something went wrong on the server.' : error.message;
  if (status === 500) console.error(error);
  res.status(status).json({ success: false, message, details: error.details });
}

module.exports = { notFound, errorHandler };
