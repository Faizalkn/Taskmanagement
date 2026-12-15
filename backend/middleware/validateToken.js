const jwt = require("jsonwebtoken");

const validate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    const error = new Error("please login to access");
    error.statusCode = 401;
    return next(error);
  }
  const token = authHeader.slice(7).trim();

  if (!token) {
    const error = new Error("Token is missing");
    error.statusCode = 401;
    return next(error);
  }
  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, decoded) => {
    if (err) {
      const error = new Error("Invalid or expired token. Please login again");
      error.statusCode = 401;
      return next(error);
    }
    if (decoded.tokenType && decoded.tokenType !== "access") {
      const error = new Error("Invalid access token");
      error.statusCode = 401;
      return next(error);
    }
    req.user = {
      userId: decoded.userId,
      role: decoded.role,
    };
    next();
  });
};
module.exports = validate;
