export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function notFoundHandler(req, res) {
  res.status(404).json({ message: "Not found" });
}

export function errorHandler(err, req, res, _next) {
  console.error(`[${req.method} ${req.path}]`, err?.message ?? err);
  const status = Number(err?.statusCode) || 500;
  const body = {
    message: err?.message ?? "Internal Server Error",
  };
  if (process.env.NODE_ENV !== "production" && err?.stack) {
    body.stack = err.stack;
  }
  res.status(status).json(body);
}

export function securityHeaders(_req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
}
