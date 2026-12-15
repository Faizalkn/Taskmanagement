const mongoose = require("mongoose")
require("dotenv").config();


const connectdb = async () => {
  try {
    if (!process.env.CONNECTION_STRING) {
      throw new Error(" Connection enviornment string is not set");
    }
    await mongoose.connect(process.env.CONNECTION_STRING);
    console.log("Database is connected");
  } catch (error) {
    console.log("databse connection is failed", error);
    throw error;
  }
};
module.exports = connectdb;
