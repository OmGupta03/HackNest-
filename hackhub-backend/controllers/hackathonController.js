const Hackathon = require('../models/Hackathon');

// @route POST /api/hackathons  (organizer, admin)
const createHackathon = async (req, res, next) => {
  try {
    const bannerImage = req.file ? `/uploads/banners/${req.file.filename}` : req.body.bannerImage || '';
    const payload = { ...req.body, bannerImage, organizer: req.user.id };
    if (typeof payload.judgingCriteria === 'string') {
      payload.judgingCriteria = JSON.parse(payload.judgingCriteria);
    }
    const hackathon = await Hackathon.create(payload);
    res.status(201).json({ success: true, hackathon });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/hackathons  (public) — supports search + filters
const getHackathons = async (req, res, next) => {
  try {
    const { search, mode, theme, registrationStatus, status } = req.query;
    const filter = { isTakedown: { $ne: true } };

    if (search) filter.title = { $regex: search, $options: 'i' };
    if (mode) filter.mode = mode;
    if (theme) filter.theme = { $regex: theme, $options: 'i' };
    if (registrationStatus) filter.registrationStatus = registrationStatus;
    if (status) filter.status = status;
    else filter.status = { $ne: 'draft' };

    const hackathons = await Hackathon.find(filter)
      .populate('organizer', 'name email')
      .populate('assignedJudges', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: hackathons.length, hackathons });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/hackathons/organizer/my  (organizer, admin)
const getOrganizerHackathons = async (req, res, next) => {
  try {
    const mongoose = require('mongoose');
    const orgIdObj = mongoose.Types.ObjectId.isValid(req.user.id) ? new mongoose.Types.ObjectId(req.user.id) : req.user.id;
    const hackathons = await Hackathon.find({ $or: [{ organizer: req.user.id }, { organizer: orgIdObj }] })
      .populate('organizer', 'name email')
      .populate('assignedJudges', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: hackathons.length, hackathons });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/hackathons/:id  (public)
const getHackathonById = async (req, res, next) => {
  try {
    const hackathon = await Hackathon.findById(req.params.id)
      .populate('organizer', 'name email')
      .populate('assignedJudges', 'name email');
    if (!hackathon) {
      return res.status(404).json({ success: false, message: 'Hackathon not found' });
    }
    res.json({ success: true, hackathon });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/hackathons/:id  (organizer who owns it, or admin)
const updateHackathon = async (req, res, next) => {
  try {
    const hackathon = await Hackathon.findById(req.params.id);
    if (!hackathon) {
      return res.status(404).json({ success: false, message: 'Hackathon not found' });
    }

    const isOwner = hackathon.organizer.toString() === req.user.id;
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this hackathon' });
    }

    const updateData = { ...req.body };
    if (req.file) {
      updateData.bannerImage = `/uploads/banners/${req.file.filename}`;
    }
    if (typeof updateData.judgingCriteria === 'string') {
      updateData.judgingCriteria = JSON.parse(updateData.judgingCriteria);
    }

    Object.assign(hackathon, updateData);
    await hackathon.save();
    res.json({ success: true, hackathon });
  } catch (err) {
    next(err);
  }
};

// @route DELETE /api/hackathons/:id  (organizer who owns it, or admin)
const deleteHackathon = async (req, res, next) => {
  try {
    const hackathon = await Hackathon.findById(req.params.id);
    if (!hackathon) {
      return res.status(404).json({ success: false, message: 'Hackathon not found' });
    }

    const isOwner = hackathon.organizer.toString() === req.user.id;
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this hackathon' });
    }

    await hackathon.deleteOne();
    res.json({ success: true, message: 'Hackathon deleted' });
  } catch (err) {
    next(err);
  }
};

// @route PATCH /api/hackathons/:id/registration  (owner organizer, or admin) — open/close registration
const toggleRegistration = async (req, res, next) => {
  try {
    const { registrationStatus } = req.body; // 'open' | 'closed'
    const hackathon = await Hackathon.findById(req.params.id);
    if (!hackathon) {
      return res.status(404).json({ success: false, message: 'Hackathon not found' });
    }

    const isOwner = hackathon.organizer.toString() === req.user.id;
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    hackathon.registrationStatus = registrationStatus;
    await hackathon.save();
    res.json({ success: true, hackathon });
  } catch (err) {
    next(err);
  }
};

// @route PATCH /api/hackathons/:id/assign-judges  (organizer who owns it, or admin)
const assignJudges = async (req, res, next) => {
  try {
    const { judgeIds } = req.body; // array of user IDs
    const hackathon = await Hackathon.findById(req.params.id);
    if (!hackathon) return res.status(404).json({ success: false, message: 'Hackathon not found' });

    const isOwner = hackathon.organizer.toString() === req.user.id;
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    hackathon.assignedJudges = judgeIds;
    await hackathon.save();
    res.json({ success: true, hackathon });
  } catch (err) {
    next(err);
  }
};

// @route PATCH /api/hackathons/:id/publish-results  (organizer who owns it, or admin)
const publishResults = async (req, res, next) => {
  try {
    const hackathon = await Hackathon.findById(req.params.id);
    if (!hackathon) return res.status(404).json({ success: false, message: 'Hackathon not found' });

    const isOwner = hackathon.organizer.toString() === req.user.id;
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    hackathon.resultsPublished = true;
    await hackathon.save();
    res.json({ success: true, hackathon });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createHackathon,
  getHackathons,
  getOrganizerHackathons,
  getHackathonById,
  updateHackathon,
  deleteHackathon,
  toggleRegistration,
  assignJudges,
  publishResults,
};
