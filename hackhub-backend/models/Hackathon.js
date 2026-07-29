const mongoose = require('mongoose');

const judgingCriteriaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    maxMarks: { type: Number, required: true },
  },
  { _id: false }
);

const hackathonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    theme: { type: String, required: true },
    mode: { type: String, enum: ['online', 'offline'], required: true },
    venue: { type: String }, // relevant mainly if mode === 'offline'
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    registrationDeadline: { type: Date, required: true },
    bannerImage: { type: String, default: '' },
    prizePool: { type: String },
    maxTeamSize: { type: Number, required: true, min: 1 },
    rules: { type: String },
    judgingCriteria: { type: [judgingCriteriaSchema], default: [] },

    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedJudges: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    registrationStatus: { type: String, enum: ['open', 'closed'], default: 'open' },
    status: {
      type: String,
      enum: ['draft', 'upcoming', 'ongoing', 'completed'],
      default: 'upcoming',
    },
    resultsPublished: { type: Boolean, default: false },
    isTakedown: { type: Boolean, default: false },
    winners: [
      {
        place: { type: Number, required: true },
        team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
        teamName: { type: String },
        projectName: { type: String },
        prize: { type: String },
        announcedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hackathon', hackathonSchema);
