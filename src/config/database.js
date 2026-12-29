const mongoose = require("mongoose");

const connectDatabase = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required");
  }
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("DB connected")
  } catch (error) {
    console.log(error.message)
  }
};

module.exports = connectDatabase;
