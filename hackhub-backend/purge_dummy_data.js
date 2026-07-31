const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './.env' });

const User = require('./models/User');
const Hackathon = require('./models/Hackathon');
const Team = require('./models/Team');
const Registration = require('./models/Registration');
const Submission = require('./models/Submission');
const Review = require('./models/Review');

async function purgeDummyData() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/hackhub');
  console.log('Connected to MongoDB. Starting purge of dummy test data...');

  // Find dummy hackathons (any hackathon NOT created by real organizer 'om231@gmail.com')
  const realUsers = await User.find({ email: 'om231@gmail.com' });
  const realUserIds = realUsers.map((u) => u._id.toString());

  const dummyHackathons = await Hackathon.find({
    organizer: { $nin: realUserIds }
  });

  const dummyHackathonIds = dummyHackathons.map((h) => h._id);
  console.log(`Found ${dummyHackathons.length} dummy hackathon(s) to remove.`);

  if (dummyHackathonIds.length > 0) {
    // 1. Delete reviews associated with dummy hackathons or dummy submissions
    const dummySubmissions = await Submission.find({ hackathon: { $in: dummyHackathonIds } });
    const dummySubmissionIds = dummySubmissions.map((s) => s._id);

    const deletedReviews = await Review.deleteMany({
      $or: [
        { submission: { $in: dummySubmissionIds } },
        { judge: { $nin: realUserIds } }
      ]
    });
    console.log(`Deleted ${deletedReviews.deletedCount} dummy review(s).`);

    // 2. Delete dummy submissions
    const deletedSubmissions = await Submission.deleteMany({
      $or: [
        { hackathon: { $in: dummyHackathonIds } },
        { _id: { $in: dummySubmissionIds } }
      ]
    });
    console.log(`Deleted ${deletedSubmissions.deletedCount} dummy submission(s).`);

    // 3. Delete dummy registrations
    const deletedRegistrations = await Registration.deleteMany({ hackathon: { $in: dummyHackathonIds } });
    console.log(`Deleted ${deletedRegistrations.deletedCount} dummy registration(s).`);

    // 4. Delete dummy teams
    const deletedTeams = await Team.deleteMany({ hackathon: { $in: dummyHackathonIds } });
    console.log(`Deleted ${deletedTeams.deletedCount} dummy team(s).`);

    // 5. Delete dummy hackathons
    const deletedHackathons = await Hackathon.deleteMany({ _id: { $in: dummyHackathonIds } });
    console.log(`Deleted ${deletedHackathons.deletedCount} dummy hackathon(s).`);

    // 6. Delete dummy users (demo organizers/judges created by script)
    const deletedUsers = await User.deleteMany({
      $or: [
        { email: /@hacknest\.com$/i },
        { email: /@example\.com$/i, role: { $in: ['judge', 'organizer'] } }
      ],
      _id: { $nin: realUserIds }
    });
    console.log(`Deleted ${deletedUsers.deletedCount} dummy user(s).`);
  }

  // Also clean any leftover duplicate or invalid hackathons
  console.log('\n--- Remaining Real Hackathons ---');
  const remainingHackathons = await Hackathon.find({}).populate('organizer', 'name email');
  remainingHackathons.forEach((h) => {
    console.log(`ID: ${h._id} | Title: ${h.title} | Organizer: ${h.organizer?.name} (${h.organizer?.email}) | Status: ${h.status}`);
  });

  mongoose.connection.close();
  console.log('Purge completed successfully.');
}

purgeDummyData().catch((err) => {
  console.error(err);
  mongoose.connection.close();
});
