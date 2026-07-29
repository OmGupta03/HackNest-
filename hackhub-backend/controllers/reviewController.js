const Review = require('../models/Review');
const Submission = require('../models/Submission');
const Hackathon = require('../models/Hackathon');

// @route GET /api/reviews/assigned (judge) — all submissions assigned to judge
const getAssignedSubmissions = async (req, res, next) => {
  try {
    const hackathons = await Hackathon.find({ assignedJudges: req.user.id }).select('_id title theme mode');
    const hackathonIds = hackathons.map((h) => h._id);

    const submissions = await Submission.find({ hackathon: { $in: hackathonIds } })
      .populate('team', 'name leader members')
      .populate('hackathon', 'title theme mode judgingCriteria');

    const reviews = await Review.find({ judge: req.user.id, submission: { $in: submissions.map((s) => s._id) } });
    const reviewMap = new Map();
    reviews.forEach((r) => reviewMap.set(r.submission.toString(), r));

    const result = submissions.map((s) => {
      const reviewObj = reviewMap.get(s._id.toString());
      return {
        ...s.toObject(),
        alreadyReviewed: Boolean(reviewObj && !reviewObj.isDraft),
        isDraft: Boolean(reviewObj && reviewObj.isDraft),
        existingReview: reviewObj || null,
      };
    });

    res.json({ success: true, count: result.length, submissions: result });
  } catch (err) {
    next(err);
  }
};

// @route POST /api/reviews (judge) — submit final evaluation (Lock & Submit)
const submitReview = async (req, res, next) => {
  try {
    const { submissionId, scores, comments, isDraft = false } = req.body;

    const submission = await Submission.findById(submissionId).populate('hackathon');
    if (!submission) return res.status(404).json({ success: false, message: 'Submission not found' });

    const isAssigned = submission.hackathon.assignedJudges.map((j) => j.toString()).includes(req.user.id);
    if (!isAssigned) return res.status(403).json({ success: false, message: 'You are not assigned to this hackathon' });

    // validate criteria
    const validCriteria = submission.hackathon.judgingCriteria.map((c) => c.name);
    for (const s of scores) {
      const criterionDef = submission.hackathon.judgingCriteria.find((c) => c.name === s.criterion);
      if (!criterionDef) {
        return res.status(400).json({ success: false, message: `Invalid criterion: ${s.criterion}` });
      }
      if (s.marks > criterionDef.maxMarks) {
        return res.status(400).json({ success: false, message: `Marks for ${s.criterion} exceed max of ${criterionDef.maxMarks}` });
      }
    }

    let review = await Review.findOne({ submission: submissionId, judge: req.user.id });
    if (review && !review.isDraft && !isDraft) {
      return res.status(400).json({ success: false, message: 'This evaluation is already locked and submitted' });
    }

    if (review) {
      review.scores = scores;
      review.comments = comments;
      review.isDraft = isDraft;
      review.submittedAt = new Date();
      await review.save();
    } else {
      review = await Review.create({
        submission: submissionId,
        judge: req.user.id,
        scores,
        comments,
        isDraft,
        submittedAt: new Date(),
      });
    }

    if (submission.status === 'pending') {
      submission.status = 'under_review';
      await submission.save();
    }

    res.status(201).json({
      success: true,
      message: isDraft ? 'Draft evaluation saved' : 'Evaluation locked & submitted successfully',
      review,
    });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/reviews/submission/:submissionId (organizer, admin)
const getReviewsForSubmission = async (req, res, next) => {
  try {
    const reviews = await Review.find({ submission: req.params.submissionId }).populate('judge', 'name email');
    res.json({ success: true, count: reviews.length, reviews });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAssignedSubmissions, submitReview, getReviewsForSubmission };
