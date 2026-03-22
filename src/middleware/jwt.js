const jwt = require('jsonwebtoken');


const JWT_SECRET = process.env.JWT_SECRET || 'gtbsystem123';


const authMiddleware = (req, res, next) => {
  const token =
    req.cookies.token || req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    // Different behavior for API and UI routes
    if (req.originalUrl.startsWith('/api')) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    req.flash('error', 'Please log in to continue');
    return res.redirect('/login');
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    console.error('JWT verify error:', err);

    if (req.originalUrl.startsWith('/api')) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    req.flash('error', 'Your session has expired. Please log in again.');
    return res.redirect('/login');
  }
};


const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    const roleFromSession = req.session?.user?.role;
    const roleFromToken = req.user?.role;
    const role = roleFromSession || roleFromToken;

    if (!role || !allowedRoles.includes(role)) {
      if (req.originalUrl.startsWith('/api')) {
        return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
      }

      req.flash('error', 'You do not have permission to access this page.');
      return res.redirect('/dashboard');
    }

    next();
  };
};

module.exports = authMiddleware;
module.exports.requireRole = requireRole;