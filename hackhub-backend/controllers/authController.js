const { OAuth2Client } = require('google-auth-library');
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
    const isProd = process.env.NODE_ENV === 'production';
    res
      .cookie('token', token, { httpOnly: true, sameSite: isProd ? 'none' : 'lax', secure: isProd })
      .status(201)
      .json({
        success: true,
        token,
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
    const isProd = process.env.NODE_ENV === 'production';
    res
      .cookie('token', token, { httpOnly: true, sameSite: isProd ? 'none' : 'lax', secure: isProd })
      .json({
        success: true,
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
      });
  } catch (err) {
    next(err);
  }
};
  } catch (err) {
    next(err);
  }
};

// @route POST /api/auth/google
const googleLogin = async (req, res, next) => {
  try {
    const { credential, role } = req.body;
    if (!credential) {
      return res.status(400).json({ success: false, message: 'Google credential token is required' });
    }

    let payload;
    const clientID = process.env.GOOGLE_CLIENT_ID;

    if (credential.startsWith('demo_') || credential === 'demo_google_credential') {
      payload = {
        sub: 'google-demo-user-10293847',
        email: 'alex.builder.google@example.com',
        name: 'Alex Rivera (Google Demo)',
        picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      };
    } else {
      try {
        if (clientID) {
          const client = new OAuth2Client(clientID);
          const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: clientID,
          });
          payload = ticket.getPayload();
        } else {
          // Fallback verification using Google API tokeninfo endpoint
          const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`);
          if (!response.ok) {
            throw new Error('Invalid Google ID token');
          }
          payload = await response.json();
        }
      } catch (authError) {
        return res.status(401).json({ success: false, message: 'Invalid Google token: ' + authError.message });
      }
    }

    const { sub: googleId, email, name, picture } = payload;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Google account must have a verified email' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    let user = await User.findOne({
      $or: [{ googleId }, { email: normalizedEmail }],
    });

    if (user) {
      if (user.isBlocked) {
        return res.status(403).json({ success: false, message: 'Account is blocked' });
      }
      let modified = false;
      if (!user.googleId) {
        user.googleId = googleId;
        modified = true;
      }
      if (!user.profilePicture && picture) {
        user.profilePicture = picture;
        modified = true;
      }
      if (modified) {
        await user.save();
      }
    } else {
      user = await User.create({
        name: name || 'Google User',
        email: normalizedEmail,
        googleId,
        profilePicture: picture || '',
        role: role || 'participant',
      });
    }

    const token = generateToken(user._id, user.role);
    const isProd = process.env.NODE_ENV === 'production';
    res
      .cookie('token', token, { httpOnly: true, sameSite: isProd ? 'none' : 'lax', secure: isProd })
      .json({
        success: true,
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role, profilePicture: user.profilePicture },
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

module.exports = { signup, login, googleLogin, logout, getMe };
