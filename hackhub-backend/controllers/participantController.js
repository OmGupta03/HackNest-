const User = require('../models/User');
const Hackathon = require('../models/Hackathon');
const Team = require('../models/Team');
const Registration = require('../models/Registration');
const Submission = require('../models/Submission');
const Review = require('../models/Review');

// @route GET /api/participant/dashboard (participant)
const getParticipantDashboardData = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // 1. Fetch User Profile
    const user = await User.findById(userId).select('-password');

    // 2. Fetch Teams user belongs to or leads
    const userTeams = await Team.find({
      $or: [{ leader: userId }, { members: userId }],
    }).populate('hackathon').populate('leader', 'name email profilePicture').populate('members', 'name email profilePicture');

    const teamHackathonIds = userTeams.map((t) => t.hackathon._id);

    // 3. Registered Hackathons
    const registeredEvents = await Hackathon.find({
      _id: { $in: teamHackathonIds },
    });

    // 4. Submissions by team
    const mySubmissions = await Submission.find({
      team: { $in: userTeams.map((t) => t._id) },
    }).populate('hackathon', 'title');

    // 5. Reviews and Judge Feedback for user's submissions
    const submissionIds = mySubmissions.map((s) => s._id);
    const reviews = await Review.find({ submission: { $in: submissionIds } }).populate('judge', 'name');

    // 6. Action Items / Urgent Deadlines
    const now = new Date();
    const actionItems = [];

    registeredEvents.forEach((event) => {
      const subDeadline = new Date(event.endDate);
      const regDeadline = new Date(event.registrationDeadline);
      const team = userTeams.find((t) => t.hackathon._id.toString() === event._id.toString());
      const submission = mySubmissions.find((s) => s.hackathon._id.toString() === event._id.toString());

      if (now < subDeadline && !submission) {
        const hoursLeft = Math.max(0, Math.round((subDeadline - now) / (1000 * 60 * 60)));
        actionItems.push({
          id: `sub_${event._id}`,
          title: `Project Submission Due`,
          eventTitle: event.title,
          hackathonId: event._id,
          deadline: event.endDate,
          hoursLeft,
          type: 'submission_pending',
          message: `Submission for ${event.title} is due in ${hoursLeft} hours!`,
        });
      }

      if (team && team.pendingInvites && team.pendingInvites.length > 0) {
        actionItems.push({
          id: `invite_${team._id}`,
          title: `Pending Teammate Invites`,
          eventTitle: event.title,
          hackathonId: event._id,
          type: 'team_invite',
          message: `${team.pendingInvites.length} pending invite(s) waiting for response in ${team.name}.`,
        });
      }
    });

    res.json({
      success: true,
      data: {
        profile: user,
        teams: userTeams,
        registeredEvents,
        submissions: mySubmissions,
        reviews,
        actionItems,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/participant/certificate/:hackathonId (participant)
const getCertificateData = async (req, res, next) => {
  try {
    const { hackathonId } = req.params;
    const userId = req.user.id;

    const user = await User.findById(userId).select('name email');
    const hackathon = await Hackathon.findById(hackathonId);
    if (!hackathon) {
      return res.status(404).json({ success: false, message: 'Hackathon not found' });
    }

    const team = await Team.findOne({
      hackathon: hackathonId,
      $or: [{ leader: userId }, { members: userId }],
    });

    if (!team) {
      return res.status(400).json({ success: false, message: 'You were not registered in a team for this event' });
    }

    // Check if team won a prize place
    let winnerPlace = null;
    let prize = null;
    if (hackathon.winners && hackathon.winners.length > 0) {
      const match = hackathon.winners.find((w) => w.team && w.team.toString() === team._id.toString());
      if (match) {
        winnerPlace = match.place;
        prize = match.prize;
      }
    }

    const certificateId = `CERT-HN-${hackathonId.substring(18)}-${userId.toString().substring(18)}`.toUpperCase();

    res.json({
      success: true,
      certificate: {
        certificateId,
        participantName: user.name,
        participantEmail: user.email,
        hackathonTitle: hackathon.title,
        teamName: team.name,
        issueDate: hackathon.endDate || new Date(),
        isWinner: Boolean(winnerPlace),
        winnerPlace,
        prize,
        organizerName: 'HackNest Platform Evaluation Board',
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getParticipantDashboardData,
  getCertificateData,
};
