const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './.env' });

const Hackathon = require('./models/Hackathon');
const Submission = require('./models/Submission');
const Team = require('./models/Team');
const User = require('./models/User');

async function inspect() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/hackhub');
  console.log('--- HACKATHONS IN DB ---');
  const hackathons = await Hackathon.find({});
  hackathons.forEach(h => console.log(`ID: ${h._id} | Title: ${h.title} | Status: ${h.status}`));

  console.log('\n--- SUBMISSIONS IN DB ---');
  const submissions = await Submission.find({}).populate('team').populate('hackathon');
  console.log(`Total Submissions: ${submissions.length}`);
  submissions.forEach(s => {
    console.log(`Sub ID: ${s._id} | Project: ${s.projectName} | Hackathon: ${s.hackathon?.title} (${s.hackathon?._id}) | Team: ${s.team?.name}`);
  });

  mongoose.connection.close();
}

inspect();
