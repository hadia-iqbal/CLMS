function requirePermission(key) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized! Please login" });
    if (!req.user.permissions || !req.user.permissions.includes(key)) {
      return res.status(403).json({ message: `Access Denied. Missing permission ${key}` });
    }
    next();
  };
}

module.exports = requirePermission;
module.exports.requirePermission = requirePermission;