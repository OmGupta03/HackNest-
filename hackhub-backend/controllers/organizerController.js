const Hackathon = require('../models/Hackathon');
const Registration = require('../models/Registration');
const Team = require('../models/Team');
const Submission = require('../models/Submission');
const User = require('../models/User');

// @route GET /api/organizer/stats  (organizer)
const getOrganizerStats = async (req, res, next) => {
  try {
    const mongoose = require('mongoose');
    const orgIdObj = mongoose.Types.ObjectId.isValid(organizerId) ? new mongoose.Types.ObjectId(organizerId) : organizerId;
    const myHackathons = await Hackathon.find({ $or: [{ organizer: organizerId }, { organizer: orgIdObj }] });
    const hackathonIds = myHackathons.map((h) => h._id);

    const totalEventsCount = myHackathons.length;
    const ongoingEventsCount = myHackathons.filter(h => h.status === 'ongoing').length;
    const upcomingEventsCount = myHackathons.filter(h => h.status === 'upcoming').length;
    const completedEventsCount = myHackathons.filter(h => h.status === 'completed').length;

    const totalTeamsCount = await Team.countDocuments({ hackathon: { $in: hackathonIds } });

    const pendingApprovalsCount = await Registration.countDocuments({
      hackathon: { $in: hackathonIds },
      status: 'pending',
    });

    const totalJudgesAssigned = myHackathons.reduce(
      (sum, h) => sum + (h.assignedJudges ? h.assignedJudges.length : 0),
      0
    );

    res.json({
      success: true,
      stats: {
        totalEvents: totalEventsCount,
        ongoingEvents: ongoingEventsCount,
        upcomingEvents: upcomingEventsCount,
        completedEvents: completedEventsCount,
        totalTeams: totalTeamsCount,
        pendingApprovals: pendingApprovalsCount,
        totalJudges: totalJudgesAssigned,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @route PATCH /api/organizer/hackathons/:id/status (organizer) — update lifecycle state
const updateHackathonStatus = async (req, res, next) => {
  try {
    const { status } = req.body; // 'draft' | 'upcoming' | 'ongoing' | 'completed'
    const hackathon = await Hackathon.findById(req.params.id);
    if (!hackathon) {
      return res.status(404).json({ success: false, message: 'Hackathon not found' });
    }

    const isOwner = hackathon.organizer.toString() === req.user.id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized action on this hackathon' });
    }

    if (!['draft', 'upcoming', 'ongoing', 'completed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status state' });
    }

    hackathon.status = status;
    await hackathon.save();

    res.json({ success: true, message: `Hackathon state updated to ${status}`, hackathon });
  } catch (err) {
    next(err);
  }
};

// @route POST /api/organizer/registrations/bulk-status (organizer) — bulk approve/reject
const bulkUpdateRegistrations = async (req, res, next) => {
  try {
    const { registrationIds, status } = req.body; // status: 'approved' | 'rejected'
    if (!Array.isArray(registrationIds) || registrationIds.length === 0) {
      return res.status(400).json({ success: false, message: 'No registrations provided' });
    }

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid target status' });
    }

    await Registration.updateMany(
      { _id: { $in: registrationIds } },
      { $set: { status } }
    );

    res.json({
      success: true,
      message: `Successfully set ${registrationIds.length} registration(s) to ${status}`,
    });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/organizer/registrations/export/:hackathonId (organizer) — CSV export
const exportRegistrationsCsv = async (req, res, next) => {
  try {
    const { hackathonId } = req.params;
    const registrations = await Registration.find({ hackathon: hackathonId })
      .populate({
        path: 'team',
        populate: [
          { path: 'leader', select: 'name email' },
          { path: 'members', select: 'name email' },
        ],
      })
      .sort({ createdAt: -1 });

    let csvContent = 'Registration ID,Team Name,Status,Team Leader,Leader Email,Member Count,Created At\n';

    registrations.forEach((reg) => {
      const teamName = reg.team ? reg.team.name.replace(/"/g, '""') : 'N/A';
      const leaderName = reg.team && reg.team.leader ? reg.team.leader.name.replace(/"/g, '""') : 'N/A';
      const leaderEmail = reg.team && reg.team.leader ? reg.team.leader.email : 'N/A';
      const memberCount = reg.team && reg.team.members ? reg.team.members.length : 0;
      const createdAt = new Date(reg.createdAt).toISOString();

      csvContent += `"${reg._id}","${teamName}","${reg.status}","${leaderName}","${leaderEmail}",${memberCount},"${createdAt}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=registrations_${hackathonId}.csv`);
    res.status(200).send(csvContent);
  } catch (err) {
    next(err);
  }
};

// @route POST /api/organizer/hackathons/:id/winners (organizer) — winner announcement wizard
const publishWinners = async (req, res, next) => {
  try {
    const { winners } = req.body; // array of { place, teamId, teamName, projectName, prize }
    const hackathon = await Hackathon.findById(req.params.id);
    if (!hackathon) {
      return res.status(404).json({ success: false, message: 'Hackathon not found' });
    }

    const isOwner = hackathon.organizer.toString() === req.user.id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized action on this hackathon' });
    }

    if (!Array.isArray(winners) || winners.length === 0) {
      return res.status(400).json({ success: false, message: 'Winner payload cannot be empty' });
    }

    hackathon.winners = winners.map((w) => ({
      place: w.place,
      team: w.teamId || null,
      teamName: w.teamName,
      projectName: w.projectName,
      prize: w.prize,
      announcedAt: new Date(),
    }));

    hackathon.resultsPublished = true;
    hackathon.status = 'completed';
    await hackathon.save();

    res.json({
      success: true,
      message: 'Winners published successfully to platform hall of fame!',
      hackathon,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getOrganizerStats,
  updateHackathonStatus,
  bulkUpdateRegistrations,
  exportRegistrationsCsv,
  publishWinners,
};
