const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    hackathon: { type: mongoose.Schema.Types.ObjectId, ref: 'Hackathon', required: true },
    leader: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    inviteCode: { type: String, default: '' },
    // pending email invites not yet accepted
    pendingInvites: [
      {
        email: { type: String, required: true },
        invitedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

teamSchema.pre('save', function () {
  if (!this.inviteCode) {
    this.inviteCode = 'HN-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  }
});

module.exports = mongoose.model('Team', teamSchema);
