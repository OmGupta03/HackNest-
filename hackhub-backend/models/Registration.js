const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    hackathon: { type: mongoose.Schema.Types.ObjectId, ref: 'Hackathon', required: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },

    leaderName: { type: String, required: true },
    leaderAge: { type: Number, required: true },
    leaderEmail: { type: String, required: true },
    teamName: { type: String, required: true },
    memberCount: { type: Number, required: true, default: 1 },
    extraMembers: [
      {
        name: { type: String },
        email: { type: String },
        age: { type: Number },
      },
    ],
  },
  { timestamps: true }
);

// one team can't register twice for the same hackathon
registrationSchema.index({ hackathon: 1, team: 1 }, { unique: true });

module.exports = mongoose.model('Registration', registrationSchema);
