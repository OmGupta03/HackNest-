const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: './hackhub-backend/.env' });

const Submission = require('./hackhub-backend/models/Submission');
const Review = require('./hackhub-backend/models/Review');

async function cleanDummyData() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/hackhub');
  console.log('Connected to MongoDB. Searching for dummy submission entries...');

  const dummySubmissions = await Submission.find({
    $or: [
      { problemStatement: /Registered team entry awaiting detailed problem writeup/i },
      { solutionDescription: /Registered team entry awaiting detailed solution writeup/i },
      { projectName: 'Registered Project Entry' }
    ]
  });

  console.log(`Found ${dummySubmissions.length} dummy submission(s) to remove.`);

  const dummyIds = dummySubmissions.map((s) => s._id);

  if (dummyIds.length > 0) {
    const deletedReviews = await Review.deleteMany({ submission: { $in: dummyIds } });
    console.log(`Deleted ${deletedReviews.deletedCount} review(s) associated with dummy submissions.`);

    const deletedSubmissions = await Submission.deleteMany({ _id: { $in: dummyIds } });
    console.log(`Deleted ${deletedSubmissions.deletedCount} dummy submission(s).`);
  } else {
    console.log('No dummy submissions found.');
  }

  mongoose.connection.close();
  console.log('Cleanup completed successfully.');
}

cleanDummyData().catch((err) => {
  console.error(err);
  mongoose.connection.close();
});
