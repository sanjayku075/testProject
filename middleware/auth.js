const jwt = require("jsonwebtoken");
const User = require("../models/user");

const authMiddleware = async (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");
  if (!token) {
    return res.status(401).json({ success:0,message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token,process.env.Jwt_scr);
    const user = await User.findById(decoded.id || decoded._id);
    if (!user) {
      return res.status(401).json({success:0, message: "Invalid token" });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({success:0, message: "Unauthorized", error: error.message });
  }
};

module.exports = { authMiddleware };