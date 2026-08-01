const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './.env' });

const User = require('./models/User');
const Hackathon = require('./models/Hackathon');
const Team = require('./models/Team');
const Registration = require('./models/Registration');
const Submission = require('./models/Submission');
const Review = require('./models/Review');

async function purgeAllDemoData() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hackhub';
  await mongoose.connect(uri);
  console.log('--- Purging All Demo/Dummy Data from MongoDB ---');

  // Delete all Reviews
  const reviewsDeleted = await Review.deleteMany({});
  console.log(`✓ Deleted ${reviewsDeleted.deletedCount} review(s).`);

  // Delete all Submissions
  const submissionsDeleted = await Submission.deleteMany({});
  console.log(`✓ Deleted ${submissionsDeleted.deletedCount} submission(s).`);

  // Delete all Registrations
  const registrationsDeleted = await Registration.deleteMany({});
  console.log(`✓ Deleted ${registrationsDeleted.deletedCount} registration(s).`);

  // Delete all Teams
  const teamsDeleted = await Team.deleteMany({});
  console.log(`✓ Deleted ${teamsDeleted.deletedCount} team(s).`);

  // Delete all Hackathons
  const hackathonsDeleted = await Hackathon.deleteMany({});
  console.log(`✓ Deleted ${hackathonsDeleted.deletedCount} hackathon(s).`);

  // Print remaining user accounts
  const users = await User.find({}).select('name email role googleId');
  console.log(`\n--- Preserved User Accounts (${users.length}) ---`);
  users.forEach((u) => {
    console.log(`- ${u.name} (${u.email}) [Role: ${u.role}]`);
  });

  await mongoose.connection.close();
  console.log('\n✅ All demo data purged successfully! Database is clean and ready.');
}

purgeAllDemoData().catch((err) => {
  console.error('Error during purge:', err);
  mongoose.connection.close();
  process.exit(1);
});
