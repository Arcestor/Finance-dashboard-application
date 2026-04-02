// This middleware checks whether the logged-in user has
// one of the allowed roles for the current route.
const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    // If req.user is missing, the auth middleware was not run first.
    if (!req.user) {
      return res.status(401).json({
        message: 'Not logged in',
      });
    }

    // req.user is attached by auth middleware after token verification.
    const userRole = req.user.role;

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        message: 'Forbidden',
      });
    }

    return next();
  };
};

module.exports = roleMiddleware;
