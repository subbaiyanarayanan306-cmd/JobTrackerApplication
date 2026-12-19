const multer = require('multer');

const notFound = (req, res, next) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || 'Something went wrong';

  if (err instanceof multer.MulterError) {
    status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'File is too large. The maximum size is 5 MB.'
        : err.message;
  }

  if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid record ID';
  }

  if (status === 500) {
    console.error(err);
    message = 'Server error. Please try again.';
  }

  res.status(status).json({ message });
};

module.exports = { notFound, errorHandler };
