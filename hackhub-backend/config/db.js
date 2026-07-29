const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hackhub');
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`DB connection error: ${err.message}`);
    process.exit(1); // fail fast — no point running a server with no DB
  }
};

module.exports = connectDB;
