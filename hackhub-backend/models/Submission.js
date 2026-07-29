const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema(
  {
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    hackathon: { type: mongoose.Schema.Types.ObjectId, ref: 'Hackathon', required: true },

    projectName: { type: String, required: true, trim: true },
    problemStatement: { type: String, required: true },
    solutionDescription: { type: String, required: true },
    githubRepo: { type: String, required: true },
    liveDemoUrl: { type: String },
    techStack: [{ type: String }],
    screenshots: [{ type: String }], // file paths
    presentationPdf: { type: String }, // file path
    demoVideoLink: { type: String },

    status: {
      type: String,
      enum: ['pending', 'under_review', 'approved', 'rejected'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

// one team can only have one submission per hackathon
submissionSchema.index({ team: 1, hackathon: 1 }, { unique: true });

module.exports = mongoose.model('Submission', submissionSchema);
