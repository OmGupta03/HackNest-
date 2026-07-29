const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @route POST /api/auth/signup
const signup = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const normalizedEmail = email ? email.toLowerCase().trim() : '';

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const user = await User.create({ name, email: normalizedEmail, password, role: role || 'participant' });
    const token = generateToken(user._id, user.role);

    res
      .cookie('token', token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' })
      .status(201)
      .json({
        success: true,
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
      });
  } catch (err) {
    next(err);
  }
};

// @route POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email ? email.toLowerCase().trim() : '';
    const user = await User.findOne({ email: normalizedEmail });

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    if (user.isBlocked) {
      return res.status(403).json({ success: false, message: 'Account is blocked' });
    }

    const token = generateToken(user._id, user.role);
    res
      .cookie('token', token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' })
      .json({
        success: true,
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
      });
  } catch (err) {
    next(err);
  }
};

// @route POST /api/auth/logout
const logout = (req, res) => {
  res.clearCookie('token').json({ success: true, message: 'Logged out' });
};

// @route GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

module.exports = { signup, login, logout, getMe };
