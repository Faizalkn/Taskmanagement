const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");
const crypto = require("crypto");
const Session = require("../models/sessionModel");

const loginpostdata = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      const error = new Error("Email and password is required");
      error.statusCode = 400;
      throw error;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const account = await userModel.findOne({
      email: normalizedEmail,
    });

    if (!account) {
      const error = new Error("Invalid credentials");
      error.statusCode = 401;
      throw error;
    }

    const ismatch = await bcrypt.compare(password, account.password);
    if (!ismatch) {
      const error = new Error("Invalid credentials");
      error.statusCode = 401;
      throw error;
    }
    // Generate session ID
    const sessionId = crypto.randomUUID();

    // Access token
    const accessToken = jwt.sign(
      {
        userId: account._id,
        role: account.role,
        tokenType: "access",
      },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "15m" },
    );

    //Refresh token
    const refreshToken = jwt.sign(
      {
        userId: account._id,
        role: account.role,
        sessionId,
        tokenType: "refresh",
      },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: "7d" },
    );

    //hashrefresh token
    const refreshTokenHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    // Store session
    await Session.create({
      userId: account._id,
      role: account.role,
      sessionId,
      refreshTokenHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    // Store cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    // Send access token to React
    return res.status(200).json({
      success: true,
      message: "Login successful",
      accessToken,
      user: {
        id: account._id,
        name: account.name,
        email: account.email,
        role: account.role,
      },
    });
  } catch (error) {
    next(error);
  }
};
const Refresh = async (req, res, next) => {
  try {
    // 1. Get refresh token from cookie
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      const error = new Error("Refresh token missing");
      error.statusCode = 401;
      throw error;
    }

    // 2. Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

    // 3. Check token payload
    if (
      decoded.tokenType !== "refresh" ||
      !decoded.sessionId ||
      !decoded.userId
    ) {
      const error = new Error("Invalid refresh token");
      error.statusCode = 401;
      throw error;
    }

    // 4. Find the exact active session
    const session = await Session.findOne({
      userId: decoded.userId,
      sessionId: decoded.sessionId,
      isRevoked: false,
    });

    if (!session) {
      const error = new Error("Session not found or revoked");
      error.statusCode = 401;
      throw error;
    }

    // 5. Check session expiry
    if (session.expiresAt <= new Date()) {
      const error = new Error("Session expired. Please login again");
      error.statusCode = 401;
      throw error;
    }

    // 6. Hash incoming refresh token
    const incomingHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    // 7. Generate new access token
    const role = session.role || decoded.role || "USER";
    const newAccessToken = jwt.sign(
      {
        userId: decoded.userId,
        role,
        tokenType: "access",
      },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "15m" },
    );

    // 8. Generate new refresh token
    const newRefreshToken = jwt.sign(
      {
        userId: decoded.userId,
        role,
        sessionId: decoded.sessionId,
        tokenType: "refresh",
      },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: "7d" },
    );
    // 9. Hash new refresh token
    const newRefreshTokenHash = crypto
      .createHash("sha256")
      .update(newRefreshToken)
      .digest("hex");

    // 10. Automically replace old hash with new hash
    const updatedSession = await Session.findOneAndUpdate(
      {
        userId: decoded.userId,
        sessionId: decoded.sessionId,
        refreshTokenHash: incomingHash,
        isRevoked: false,
        expiresAt: { $gt: new Date() },
      },
      {
        $set: {
          refreshTokenHash: newRefreshTokenHash,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      },
      { new: true },
    );

    // 11. Handle failed rotation
    if (!updatedSession) {
      await Session.findOneAndUpdate(
        {
          userId: decoded.userId,
          sessionId: decoded.sessionId,
        },
        {
          $set: { isRevoked: true },
        },
      );

      const error = new Error(
        "Refresh token reuse detected. Please login again",
      );
      error.statusCode = 401;
      throw error;
    }

    // 12. Send new refresh token cookie
    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    // 13. Send new access token
    res.status(200).json({
      message: "Token refreshed successfully",
      accessToken: newAccessToken,
    });
  } catch (err) {
    next(err);
  }
};

const Logout = async (req, res, next) => {
  try {
    // 1. Get refresh token from cookie
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      const error = new Error("Already logged out");
      error.statusCode = 401;
      throw error;
    }

    // 2. Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

    // 3. Check token type
    if (
      decoded.tokenType !== "refresh" ||
      !decoded.userId ||
      !decoded.sessionId
    ) {
      const error = new Error("Invalid refresh token");
      error.statusCode = 401;
      throw error;
    }

    // 4. Revoke only this device's session
    await Session.findOneAndUpdate(
      {
        userId: decoded.userId,
        sessionId: decoded.sessionId,
        isRevoked: false,
      },
      {
        $set: { isRevoked: true },
      },
    );

    // 5. Clear refresh token cookie
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    // 6. Send response
    res.status(200).json({
      message: "Logged out successfully",
    });
  } catch (err) {
    next(err);
  }
};
module.exports = { loginpostdata, Refresh, Logout };
