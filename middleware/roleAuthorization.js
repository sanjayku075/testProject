const roleAuthorization = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: 0, message: "Unauthorized" });
    }

    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    if (!roles.includes(req.user.userType)) {
      return res.status(403).json({
        success: 0,
        message: `Access denied. Required role: ${roles.join(" or ")}`
      });
    }

    next();
  };
};

module.exports = { roleAuthorization };

