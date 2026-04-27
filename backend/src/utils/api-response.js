function success(res, data, statusCode = 200) {
  return res.status(statusCode).json({ success: true, ...data });
}

function created(res, data) {
  return success(res, data, 201);
}

function error(res, message, statusCode = 400, errors) {
  return res.status(statusCode).json({ success: false, message, errors });
}

function notFound(res, message = 'Resource not found') {
  return error(res, message, 404);
}

function serverError(res, err) {
  console.error("Server Error:", err);
  return error(res, "Internal server error", 500);
}

module.exports = { success, created, error, notFound, serverError };
