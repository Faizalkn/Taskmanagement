const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ["USER"],
    default: "USER",
  },
  name:{
    type:String,
    required:true
  },
  email:{
    type:String,
    required:true,
    unique:true,
    lowercase:true,
    trim:true
  },
  profileImage: {
    type: String,
    default: "",
  },
  password:{
    type:String,
    required:true
  }
});

module.exports = mongoose.model("User", userSchema);
