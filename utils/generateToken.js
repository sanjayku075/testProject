const jwt = require('jsonwebtoken');

const generateAccessToken = (user) => {
    return jwt.sign(
      {   
        id: user._id, 
        role: user.userType || user.role,
        isActive: user.active !== undefined ? user.active : true,
      },
      process.env.Jwt_scr,
      { expiresIn: '30d' } 
    );
  };
  
const generateRefreshToken = (user) => {
    return jwt.sign(
        {   
            id: user._id, 
            role: user.userType || user.role,
            isActive: user.active !== undefined ? user.active : true,
          },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: '365d' }
    );
  }

module.exports={
  generateAccessToken,generateRefreshToken
}