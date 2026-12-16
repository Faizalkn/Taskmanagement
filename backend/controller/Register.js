const bcrypt = require("bcrypt");
const userModel = require("../models/userModel");

const registerPostdata = async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      const error = new Error("All fields required");
      error.statusCode = 400;
      throw error;
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[a-zA-Z\s]+$/.test(normalizedName)) {
      const error = new Error("Invalid name");
      error.statusCode = 400;
      throw error;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      const error = new Error("Invalid email address");
      error.statusCode = 400;
      throw error;
    }

    if (password.length < 8) {
      const error = new Error("Password must be at least 8 characters");
      error.statusCode = 400;
      throw error;
    }

    const existingUser = await userModel.findOne({ email: normalizedEmail });
    if (existingUser) {
      const error = new Error("User already exists");
      error.statusCode = 400;
      throw error;
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    await userModel.create({
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
    });
    return res.status(201).json({
      success: true,
      message: "Registration successful",
    });
  } catch (error) {
    if (error.code === 11000) {
      error.statusCode = 400;
      error.message = "User already exists";
    }
    next(error);
  }
};
module.exports = { registerPostdata };