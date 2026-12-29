export function adminAuth(req, res, next) {
  if (!req.session.isAdmin) {
    return res.status(401).json({ message: 'Please log in as admin' });
  }
  next();
}
