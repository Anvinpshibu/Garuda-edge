function success(res, data = null, statusCode = 200, meta = null) {
  const body = {
    success: true,
    data,
    error: null,
  };

  if (meta) {
    body.meta = meta;
  }

  return res.status(statusCode).json(body);
}

function error(res, message, statusCode = 400, code = 'REQUEST_ERROR', details = null) {
  return res.status(statusCode).json({
    success: false,
    data: null,
    error: {
      code,
      message,
      details,
    },
  });
}

module.exports = {
  success,
  error,
};
