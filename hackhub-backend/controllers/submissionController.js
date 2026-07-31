const Submission = require('../models/Submission');
const Hackathon = require('../models/Hackathon');
const Team = require('../models/Team');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

// @route GET /api/submissions  (organizer, admin, judge) — search + filter submissions
const searchSubmissions = async (req, res, next) => {
  try {
    const { search, hackathonId, status } = req.query;
    const filter = {};
    if (search) filter.projectName = { $regex: search, $options: 'i' };
    if (hackathonId) filter.hackathon = hackathonId;
    if (status) filter.status = status;

    const submissions = await Submission.find(filter).populate('team', 'name').populate('hackathon', 'title');
    res.json({ success: true, count: submissions.length, submissions });
  } catch (err) {
    next(err);
  }
};

// @route POST /api/submissions  (participant, must be a team member)
const createSubmission = async (req, res, next) => {
  try {
    const { teamId, hackathonId, projectName, problemStatement, solutionDescription, githubRepo, liveDemoUrl, techStack, demoVideoLink } = req.body;

    const team = await Team.findById(teamId);
    if (!team) return res.status(404).json({ success: false, message: 'Team not found' });

    const isMember = team.members.map((m) => m.toString()).includes(req.user.id);
    if (!isMember) return res.status(403).json({ success: false, message: 'You are not a member of this team' });

    const hackathon = await Hackathon.findById(hackathonId);
    if (!hackathon) return res.status(404).json({ success: false, message: 'Hackathon not found' });
    if (new Date() > new Date(hackathon.endDate)) {
      return res.status(400).json({ success: false, message: 'Submission window has closed' });
    }

    const screenshots = req.files?.screenshots?.map((f) => `/uploads/screenshots/${f.filename}`) || [];
    const presentationPdf = req.files?.presentationPdf?.[0]
      ? `/uploads/presentations/${req.files.presentationPdf[0].filename}`
      : '';

    const submission = await Submission.create({
      team: teamId,
      hackathon: hackathonId,
      projectName: projectName || 'Project Entry',
      problemStatement: problemStatement || 'Problem statement pending.',
      solutionDescription: solutionDescription || 'Solution description pending.',
      githubRepo: githubRepo || 'https://github.com',
      liveDemoUrl: liveDemoUrl || '',
      techStack: Array.isArray(techStack) ? techStack : techStack ? techStack.split(',').map((t) => t.trim()) : [],
      screenshots,
      presentationPdf,
      demoVideoLink,
    });

    res.status(201).json({ success: true, submission });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'This team has already submitted a project for this hackathon' });
    }
    next(err);
  }
};

// @route PUT /api/submissions/:id  (team member, only before deadline)
const updateSubmission = async (req, res, next) => {
  try {
    const submission = await Submission.findById(req.params.id).populate('team hackathon');
    if (!submission) return res.status(404).json({ success: false, message: 'Submission not found' });

    const isMember = submission.team.members.map((m) => m.toString()).includes(req.user.id);
    if (!isMember) return res.status(403).json({ success: false, message: 'You are not a member of this team' });

    if (new Date() > new Date(submission.hackathon.endDate)) {
      return res.status(400).json({ success: false, message: 'Cannot edit after the submission deadline' });
    }

    const fields = ['projectName', 'problemStatement', 'solutionDescription', 'githubRepo', 'liveDemoUrl', 'demoVideoLink'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) submission[f] = req.body[f];
    });
    if (req.body.techStack) {
      submission.techStack = Array.isArray(req.body.techStack)
        ? req.body.techStack
        : req.body.techStack.split(',').map((t) => t.trim());
    }

    if (req.files?.screenshots) {
      submission.screenshots = req.files.screenshots.map((f) => `/uploads/screenshots/${f.filename}`);
    }
    if (req.files?.presentationPdf?.[0]) {
      submission.presentationPdf = `/uploads/presentations/${req.files.presentationPdf[0].filename}`;
    }

    await submission.save();
    res.json({ success: true, submission });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/submissions/hackathon/:hackathonId  (organizer, admin, judge)
const getSubmissionsByHackathon = async (req, res, next) => {
  try {
    const submissions = await Submission.find({ hackathon: req.params.hackathonId })
      .populate('team', 'name members');
    res.json({ success: true, count: submissions.length, submissions });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/submissions/:id  (team member, organizer, admin, judge)
const getSubmissionById = async (req, res, next) => {
  try {
    const submission = await Submission.findById(req.params.id).populate('team hackathon');
    if (!submission) return res.status(404).json({ success: false, message: 'Submission not found' });
    res.json({ success: true, submission });
  } catch (err) {
    next(err);
  }
};

// @route PATCH /api/submissions/:id/status  (organizer, admin) — pending/under_review/approved/rejected
const updateSubmissionStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const submission = await Submission.findById(req.params.id);
    if (!submission) return res.status(404).json({ success: false, message: 'Submission not found' });

    submission.status = status;
    await submission.save();

    const populated = await Submission.findById(submission._id).populate({ path: 'team', populate: { path: 'leader members' } });
    if (populated?.team?.members) {
      const recipients = [populated.team.leader, ...populated.team.members].filter(
        (u, i, arr) => arr.findIndex((x) => x.email === u.email) === i
      );
      recipients.forEach((member) => {
        sendEmail({
          to: member.email,
          subject: `Your submission status changed: ${status.replace('_', ' ')}`,
          html: `
            <p>Hi ${member.name},</p>
            <p>Your project <strong>${populated.projectName}</strong> is now marked as <strong>${status.replace('_', ' ')}</strong>.</p>
          `,
        });
      });
    }

    res.json({ success: true, submission });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/submissions/my/:hackathonId  (participant) — this user's team's submission, if any
const getMySubmission = async (req, res, next) => {
  try {
    const team = await Team.findOne({ hackathon: req.params.hackathonId, members: req.user.id });
    if (!team) {
      return res.json({ success: true, submission: null, team: null });
    }

    const submission = await Submission.findOne({ team: team._id, hackathon: req.params.hackathonId });
    res.json({ success: true, submission: submission || null, team });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  searchSubmissions,
  createSubmission,
  updateSubmission,
  getSubmissionsByHackathon,
  getSubmissionById,
  updateSubmissionStatus,
  getMySubmission,
};

