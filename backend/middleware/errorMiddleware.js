export const errorHandler = (err, req, res, next) => {
  
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  
  if (res.statusCode && res.statusCode !== 200) {
    statusCode = res.statusCode;
  }

  if (err.name === 'SequelizeValidationError') {
    statusCode = 400;
    message = err.errors.map((e) => e.message).join(', ');
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 400;
    const field = err.errors?.[0]?.path || 'field';
    message = `An account with this ${field} already exists`;
  }

  
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    statusCode = 400;
    message = 'Referenced record does not exist';
  }

  
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token. Please log in again.';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please log in again.';
  }

  
  if (statusCode >= 500) {
    console.error(`[ERROR ${statusCode}] ${err.name}: ${err.message}`);
    if (process.env.NODE_ENV === 'development') console.error(err.stack);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && statusCode >= 500 && { stack: err.stack }),
  });
};

export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}
