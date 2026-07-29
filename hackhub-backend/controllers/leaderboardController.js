const mongoose = require('mongoose');
const Submission = require('../models/Submission');
const Hackathon = require('../models/Hackathon');

// @route GET /api/leaderboard/:hackathonId  (public - gated by resultsPublished)
const getLeaderboard = async (req, res, next) => {
  try {
    const hackathonId = new mongoose.Types.ObjectId(req.params.hackathonId);

    const hackathon = await Hackathon.findById(hackathonId);
    if (!hackathon) return res.status(404).json({ success: false, message: 'Hackathon not found' });
    if (!hackathon.resultsPublished) {
      return res.status(403).json({ success: false, message: 'Results have not been published yet' });
    }

    const leaderboard = await Submission.aggregate([
      { $match: { hackathon: hackathonId } },

      // pull in all reviews for each submission
      {
        $lookup: {
          from: 'reviews',
          localField: '_id',
          foreignField: 'submission',
          as: 'reviews',
        },
      },

      // only rank submissions that have at least one review
      { $match: { 'reviews.0': { $exists: true } } },

      // average totalScore across all judges who reviewed this submission
      {
        $addFields: {
          averageScore: { $avg: '$reviews.totalScore' },
          reviewCount: { $size: '$reviews' },
        },
      },

      // pull in team info
      {
        $lookup: {
          from: 'teams',
          localField: 'team',
          foreignField: '_id',
          as: 'teamInfo',
        },
      },
      { $unwind: '$teamInfo' },

      // sort highest score first
      { $sort: { averageScore: -1 } },

      // shape the output
      {
        $project: {
          _id: 0,
          submissionId: '$_id',
          projectName: 1,
          teamName: '$teamInfo.name',
          averageScore: { $round: ['$averageScore', 2] },
          reviewCount: 1,
        },
      },
    ]);

    // add rank after sorting (aggregation doesn't give array index directly)
    const ranked = leaderboard.map((entry, index) => ({
      rank: index + 1,
      ...entry,
    }));

    res.json({ success: true, count: ranked.length, leaderboard: ranked });
  } catch (err) {
    next(err);
  }
};

module.exports = { getLeaderboard };
