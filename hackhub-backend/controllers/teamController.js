const Team = require('../models/Team');
const Hackathon = require('../models/Hackathon');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

// @route GET /api/teams  (organizer, admin) — search + filter teams
const searchTeams = async (req, res, next) => {
  try {
    const { search, hackathonId } = req.query;
    const filter = {};
    if (search) filter.name = { $regex: search, $options: 'i' };
    if (hackathonId) filter.hackathon = hackathonId;

    const teams = await Team.find(filter).populate('leader', 'name email').populate('hackathon', 'title');
    res.json({ success: true, count: teams.length, teams });
  } catch (err) {
    next(err);
  }
};

// @route POST /api/teams  (participant) — create team for a hackathon
const createTeam = async (req, res, next) => {
  try {
    const { name, hackathonId } = req.body;

    const hackathon = await Hackathon.findById(hackathonId);
    if (!hackathon) return res.status(404).json({ success: false, message: 'Hackathon not found' });

    const team = await Team.create({
      name,
      hackathon: hackathonId,
      leader: req.user.id,
      members: [req.user.id],
    });

    res.status(201).json({ success: true, team });
  } catch (err) {
    next(err);
  }
};

// @route POST /api/teams/:id/invite  (leader only) — invite by email
const inviteMember = async (req, res, next) => {
  try {
    const { email } = req.body;
    const team = await Team.findById(req.params.id).populate('hackathon');
    if (!team) return res.status(404).json({ success: false, message: 'Team not found' });

    const isLeader = team.leader.toString() === req.user.id;
    if (!isLeader) return res.status(403).json({ success: false, message: 'Only the team leader can invite' });

    if (team.members.length >= team.hackathon.maxTeamSize) {
      return res.status(400).json({ success: false, message: 'Team has reached its max size' });
    }

    const invitedUser = await User.findOne({ email });
    if (!invitedUser) {
      return res.status(404).json({ success: false, message: 'No registered user with this email' });
    }
    if (team.members.includes(invitedUser._id)) {
      return res.status(400).json({ success: false, message: 'User is already a member' });
    }

    team.pendingInvites.push({ email });
    await team.save();

    const inviter = await User.findById(req.user.id);
    sendEmail({
      to: email,
      subject: `You've been invited to join "${team.name}" on HackNest`,
      html: `
        <p>Hi,</p>
        <p><strong>${inviter?.name || 'A team leader'}</strong> invited you to join the team <strong>${team.name}</strong> for the hackathon <strong>${team.hackathon.title}</strong>.</p>
        <p>Log in to HackNest and accept the invite from your Team page.</p>
      `,
    });

    res.json({ success: true, message: 'Invite sent', team });
  } catch (err) {
    next(err);
  }
};

// @route POST /api/teams/:id/accept-invite  (invited participant accepts)
const acceptInvite = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id).populate('hackathon');
    if (!team) return res.status(404).json({ success: false, message: 'Team not found' });

    const user = await User.findById(req.user.id);
    const isInvited = team.pendingInvites.some((inv) => inv.email.toLowerCase() === user.email.toLowerCase());
    if (!isInvited) return res.status(403).json({ success: false, message: 'No invite found for this account' });

    if (team.members.length >= team.hackathon.maxTeamSize) {
      return res.status(400).json({ success: false, message: 'Team has reached its max size' });
    }

    team.members.push(user._id);
    team.pendingInvites = team.pendingInvites.filter((inv) => inv.email.toLowerCase() !== user.email.toLowerCase());
    await team.save();

    res.json({ success: true, team });
  } catch (err) {
    next(err);
  }
};

// @route DELETE /api/teams/:id/members/:memberId  (leader only)
const removeMember = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ success: false, message: 'Team not found' });

    const isLeader = team.leader.toString() === req.user.id;
    if (!isLeader) return res.status(403).json({ success: false, message: 'Only the team leader can remove members' });

    if (req.params.memberId === team.leader.toString()) {
      return res.status(400).json({ success: false, message: 'Leader cannot remove themselves — transfer leadership first' });
    }

    team.members = team.members.filter((m) => m.toString() !== req.params.memberId);
    await team.save();

    res.json({ success: true, team });
  } catch (err) {
    next(err);
  }
};

// @route PATCH /api/teams/:id/leave  (any member except leader)
const leaveTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ success: false, message: 'Team not found' });

    if (team.leader.toString() === req.user.id) {
      return res.status(400).json({ success: false, message: 'Leader must transfer leadership before leaving' });
    }

    team.members = team.members.filter((m) => m.toString() !== req.user.id);
    await team.save();

    res.json({ success: true, message: 'Left the team' });
  } catch (err) {
    next(err);
  }
};

// @route PATCH /api/teams/:id/transfer-leadership  (leader only)
const transferLeadership = async (req, res, next) => {
  try {
    const { newLeaderId } = req.body;
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ success: false, message: 'Team not found' });

    const isLeader = team.leader.toString() === req.user.id;
    if (!isLeader) return res.status(403).json({ success: false, message: 'Only the current leader can transfer leadership' });

    if (!team.members.map((m) => m.toString()).includes(newLeaderId)) {
      return res.status(400).json({ success: false, message: 'New leader must be an existing team member' });
    }

    team.leader = newLeaderId;
    await team.save();

    res.json({ success: true, team });
  } catch (err) {
    next(err);
  }
};

// @route DELETE /api/teams/:id  (leader only)
const deleteTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ success: false, message: 'Team not found' });

    const isLeader = team.leader.toString() === req.user.id;
    if (!isLeader) return res.status(403).json({ success: false, message: 'Only the team leader can delete the team' });

    await team.deleteOne();
    res.json({ success: true, message: 'Team deleted' });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/teams/hackathon/:hackathonId  (organizer view-only, or admin)
const getTeamsByHackathon = async (req, res, next) => {
  try {
    const teams = await Team.find({ hackathon: req.params.hackathonId })
      .populate('leader', 'name email')
      .populate('members', 'name email');
    res.json({ success: true, count: teams.length, teams });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/teams/my/:hackathonId  (participant) — get my team for a specific hackathon, if any
const getMyTeamForHackathon = async (req, res, next) => {
  try {
    const team = await Team.findOne({
      hackathon: req.params.hackathonId,
      members: req.user.id,
    })
      .populate('leader', 'name email')
      .populate('members', 'name email');

    // also check pending invites for this user's email, in case they're invited but haven't accepted
    const user = await User.findById(req.user.id);
    const pendingInvite = await Team.findOne({
      hackathon: req.params.hackathonId,
      'pendingInvites.email': { $regex: `^${user.email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
    }).select('_id name');

    res.json({ success: true, team: team || null, pendingInvite: pendingInvite || null });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  searchTeams,
  createTeam,
  inviteMember,
  acceptInvite,
  removeMember,
  leaveTeam,
  transferLeadership,
  deleteTeam,
  getTeamsByHackathon,
  getMyTeamForHackathon,
};

