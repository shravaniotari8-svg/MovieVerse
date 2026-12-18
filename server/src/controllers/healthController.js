export function getHealth(_req, res) {
  res.status(200).json({
    status: 'ok',
    message: 'MovieVerse 2.0 backend is running',
    timestamp: new Date().toISOString(),
  });
}

