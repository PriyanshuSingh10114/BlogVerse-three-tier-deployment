import { ZodError } from 'zod';
export default function errorHandler(err, _req, res, next) {
  if (res.headersSent) return next(err);
  const status =
    err instanceof ZodError || err.name === 'ValidationError'
      ? 400
      : err.code === 11000
        ? 409
        : err.status;
  const message = {
    400: 'Invalid request',
    401: 'Invalid credentials or session',
    403: 'Forbidden',
    404: 'Not found',
    409: 'Conflict',
    413: 'Body too large',
    415: 'Unsupported media type',
    503: 'Service unavailable',
  }[status];
  res.status(message ? status : 500).json({ success: false, message: message || 'Internal error' });
}
export function fail(status) {
  throw Object.assign(Error(), { status });
}
