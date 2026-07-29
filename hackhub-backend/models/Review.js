const mongoose = require('mongoose');

const scoreEntrySchema = new mongoose.Schema(
  {
    criterion: { type: String, required: true },
    marks: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const reviewSchema = new mongoose.Schema(
  {
    submission: { type: mongoose.Schema.Types.ObjectId, ref: 'Submission', required: true },
    judge: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    scores: { type: [scoreEntrySchema], default: [] },
    totalScore: { type: Number, default: 0 },
    comments: { type: String, default: '' },
    isDraft: { type: Boolean, default: false },
    submittedAt: { type: Date },
  },
  { timestamps: true }
);

// one judge can only review a given submission once
reviewSchema.index({ submission: 1, judge: 1 }, { unique: true });

// auto-calculate totalScore whenever scores change
reviewSchema.pre('save', function () {
  if (this.isModified('scores')) {
    this.totalScore = this.scores.reduce((sum, s) => sum + s.marks, 0);
  }
});

module.exports = mongoose.model('Review', reviewSchema);
