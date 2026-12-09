export function notFound(req, res, next) {
  const err = Object.assign(new Error('Route not found'), { status: 404 });
  next(err);
}
