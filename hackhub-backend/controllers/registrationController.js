const Registration = require('../models/Registration');
const Hackathon = require('../models/Hackathon');
const Team = require('../models/Team');
const sendEmail = require('../utils/sendEmail');

// @route POST /api/registrations  (participant, must be team leader)
const registerTeam = async (req, res, next) => {
  try {
    const {
      hackathonId,
      teamId,
      leaderName,
      leaderAge,
      leaderEmail,
      teamName,
      memberCount,
      extraMembers
    } = req.body;

    const hackathon = await Hackathon.findById(hackathonId);
    if (!hackathon) return res.status(404).json({ success: false, message: 'Hackathon not found' });
    if (hackathon.registrationStatus === 'closed') {
      return res.status(400).json({ success: false, message: 'Registration is closed for this hackathon' });
    }

    const team = await Team.findById(teamId);
    if (!team) return res.status(404).json({ success: false, message: 'Team not found' });
    if (team.leader.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Only the team leader can register the team' });
    }

    let registration = await Registration.findOne({ hackathon: hackathonId, team: teamId });
    if (registration) {
      registration.leaderName = leaderName;
      registration.leaderAge = leaderAge;
      registration.leaderEmail = leaderEmail;
      registration.teamName = teamName;
      registration.memberCount = memberCount;
      registration.extraMembers = extraMembers;
      await registration.save();

      if (teamName && team.name !== teamName) {
        team.name = teamName;
        await team.save();
      }
      return res.status(200).json({ success: true, registration, updated: true });
    }

    registration = await Registration.create({
      hackathon: hackathonId,
      team: teamId,
      leaderName,
      leaderAge,
      leaderEmail,
      teamName,
      memberCount,
      extraMembers
    });
    res.status(201).json({ success: true, registration });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'Team already registered for this hackathon' });
    }
    next(err);
  }
};

// @route GET /api/registrations/my/:hackathonId  (participant)
const getMyRegistration = async (req, res, next) => {
  try {
    const userTeams = await Team.find({ members: req.user.id, hackathon: req.params.hackathonId }).select('_id');
    const teamIds = userTeams.map((t) => t._id);
    const registration = await Registration.findOne({
      hackathon: req.params.hackathonId,
      team: { $in: teamIds },
    });
    res.json({ success: true, registration: registration || null });
  } catch (err) {
    next(err);
  }
};

// @route PATCH /api/registrations/:id/cancel  (team leader)
const cancelRegistration = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id).populate('team');
    if (!registration) return res.status(404).json({ success: false, message: 'Registration not found' });

    if (registration.team.leader.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Only the team leader can cancel registration' });
    }

    await registration.deleteOne();
    res.json({ success: true, message: 'Registration cancelled' });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/registrations/hackathon/:hackathonId  (organizer, admin)
const getRegistrationsForHackathon = async (req, res, next) => {
  try {
    const registrations = await Registration.find({ hackathon: req.params.hackathonId })
      .populate({ path: 'team', populate: { path: 'leader members', select: 'name email' } });
    res.json({ success: true, count: registrations.length, registrations });
  } catch (err) {
    next(err);
  }
};

// @route PATCH /api/registrations/:id/status  (organizer, admin) — approve/reject
const updateRegistrationStatus = async (req, res, next) => {
  try {
    const { status } = req.body; // 'approved' | 'rejected'
    const registration = await Registration.findById(req.params.id);
    if (!registration) return res.status(404).json({ success: false, message: 'Registration not found' });

    registration.status = status;
    await registration.save();

    const populated = await registration.populate({ path: 'team', populate: { path: 'leader members' } });
    const hackathon = await Hackathon.findById(populated.hackathon);

    const recipients = [populated.team.leader, ...populated.team.members].filter(
      (u, i, arr) => arr.findIndex((x) => x.email === u.email) === i
    );

    recipients.forEach((member) => {
      sendEmail({
        to: member.email,
        subject: `Registration ${status} for ${hackathon?.title || 'your hackathon'}`,
        html: `
          <p>Hi ${member.name},</p>
          <p>Your team <strong>${populated.team.name}</strong>'s registration has been <strong>${status}</strong> by the organizer.</p>
        `,
      });
    });

    res.json({ success: true, registration });
  } catch (err) {
    next(err);
  }
};

module.exports = { registerTeam, cancelRegistration, getRegistrationsForHackathon, updateRegistrationStatus, getMyRegistration };
