const bcrypt = require("bcrypt");
const userModel = require("../models/userModel");

const registerPostdata = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      const error = new Error("All fields required"); // chenking all fields
      error.statusCode = 400;
      throw error;
    }
    if (!/^[a-zA-Z\s]+$/.test(name)) {
      const error = new Error("Invalid name");
      error.statusCode = 400;
      throw error;
    }
    if (password.length < 8) {
      const error = new Error("Password must be at least 8 characters");
      error.statusCode = 400;
      throw error;
    }
    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      const error = new Error("user already exist");
      error.statusCode = 400;
      throw error;
    }
    const hashedPassword = await bcrypt.hash(password, 10); // password encryption 

    const createUser = await userModel.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
    });
    return res.status(201).json({
        success:true,
        message: "Resgistration successful"
    })
  } catch (error) {
    next(error);
  }
};
module.exports= {registerPostdata}