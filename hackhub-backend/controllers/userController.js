const User = require('../models/User');

// @route GET /api/users/me  (any logged-in user)
const getMyProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/users/me  (any logged-in user) — update own profile
const updateMyProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const { name } = req.body;
    if (name) user.name = name;

    if (req.file) {
      user.profilePicture = `/uploads/profile-pictures/${req.file.filename}`;
    }

    await user.save();
    res.json({ success: true, user: { ...user.toObject(), password: undefined } });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/users/judges  (organizer, admin)
const getJudgesList = async (req, res, next) => {
  try {
    const judges = await User.find({
      role: 'judge',
      isBlocked: false,
      email: { $not: /\d{10,}|@hacknest\.com$|@example\.com$/ }
    }).select('name email');
    res.json({ success: true, judges });
  } catch (err) {
    next(err);
  }
};

// @route POST /api/users/judges  (organizer, admin)
const createJudge = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = email ? email.toLowerCase().trim() : '';

    if (!name || !normalizedEmail || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const judge = await User.create({
      name,
      email: normalizedEmail,
      password,
      role: 'judge',
    });

    res.status(201).json({
      success: true,
      judge: { _id: judge._id, name: judge.name, email: judge.email },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMyProfile, updateMyProfile, getJudgesList, createJudge };
