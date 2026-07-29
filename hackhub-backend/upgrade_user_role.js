const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');

async function upgrade() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/hackhub');
  const user = await User.findOneAndUpdate(
    { email: 'om@gmail.com' },
    { role: 'organizer' },
    { new: true }
  );
  if (user) {
    console.log(`✅ Successfully upgraded user ${user.name} (${user.email}) to role: ${user.role}`);
  } else {
    console.log('User not found');
  }
  mongoose.connection.close();
}

upgrade().catch(console.error);
