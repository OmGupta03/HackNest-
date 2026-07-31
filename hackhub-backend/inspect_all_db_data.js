const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './.env' });

const User = require('./models/User');
const Hackathon = require('./models/Hackathon');
const Team = require('./models/Team');
const Registration = require('./models/Registration');
const Submission = require('./models/Submission');
const Review = require('./models/Review');

async function inspectDB() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/hackhub');
  console.log('=== USERS ===');
  const users = await User.find({}).select('name email role createdAt');
  users.forEach((u) => console.log(`${u._id} | ${u.role} | ${u.email} | ${u.name} | ${u.createdAt}`));
  console.log(`Total users: ${users.length}`);

  console.log('\n=== HACKATHONS ===');
  const hackathons = await Hackathon.find({}).populate('organizer', 'name email').select('title organizer status createdAt');
  hackathons.forEach((h) => console.log(`${h._id} | ${h.title} | Org: ${h.organizer?.name} (${h.organizer?.email}) | Status: ${h.status} | Created: ${h.createdAt}`));

  console.log('\n=== TEAMS ===');
  const teams = await Team.find({}).select('name leader members createdAt');
  teams.forEach((t) => console.log(`${t._id} | ${t.name} | Members: ${t.members.length} | Created: ${t.createdAt}`));

  console.log('\n=== SUBMISSIONS ===');
  const subs = await Submission.find({}).populate('hackathon', 'title').populate('team', 'name').select('projectName team hackathon createdAt');
  subs.forEach((s) => console.log(`${s._id} | ${s.projectName} | Team: ${s.team?.name} | Event: ${s.hackathon?.title} | Created: ${s.createdAt}`));

  console.log('\n=== REVIEWS ===');
  const revs = await Review.find({}).populate('judge', 'name email').select('judge totalScore createdAt');
  revs.forEach((r) => console.log(`${r._id} | Judge: ${r.judge?.name} | Score: ${r.totalScore} | Created: ${r.createdAt}`));

  mongoose.connection.close();
}

inspectDB().catch(console.error);
