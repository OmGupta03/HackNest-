const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './hackhub-backend/.env' });

const User = require('./hackhub-backend/models/User');

async function check() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/hackhub');
  const users = await User.find({}).select('name email role isBlocked createdAt').sort({ createdAt: -1 });
  console.log('--- Database Users List ---');
  users.forEach((u) => {
    console.log(`ID: ${u._id} | Name: ${u.name} | Email: ${u.email} | Role: ${u.role} | Blocked: ${u.isBlocked}`);
  });
  mongoose.connection.close();
}

check().catch(console.error);
