export default function role(requiredRole) {
  return (req, res, next) => {
    if (req.user && req.user.role === requiredRole) {
      return next();
    }
    return res.status(403).json({ error: 'Forbidden: insufficient role' });
  };
} 