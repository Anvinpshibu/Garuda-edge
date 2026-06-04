function ingestionError(message, statusCode = 400, code = 'INGESTION_ERROR', details = null) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  err.details = details;
  return err;
}

module.exports = { ingestionError };
