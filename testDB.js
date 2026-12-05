require("dotenv").config();

const mongoose = require("mongoose");

async function testConnection() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000
    });

    console.log("MongoDB Connected Successfully!");
    await mongoose.disconnect();
  } catch (error) {
    console.log("Connection Error:", error);
  }
}

testConnection();