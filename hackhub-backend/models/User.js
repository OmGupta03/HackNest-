const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    googleId: { type: String, unique: true, sparse: true },
    password: {
      type: String,
      required: function () {
        return !this.googleId;
      },
      minlength: 6,
    },
    role: {
      type: String,
      enum: ['admin', 'organizer', 'participant', 'judge'],
      default: 'participant',
    },
    profilePicture: { type: String, default: '' },
    isBlocked: { type: Boolean, default: false },
    bio: { type: String, default: 'Full-stack builder passionate about open source and rapid hackathon prototypes.' },
    skills: { type: [String], default: ['React', 'Node.js', 'TailwindCSS', 'Python', 'MongoDB'] },
    earnedBadges: { type: [String], default: ['Registered Builder', 'Verified Hacker'] },
  },
  { timestamps: true }
);

// Hash password before saving — only if it changed and exists
userSchema.pre('save', async function () {
  if (!this.password || !this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Instance method to compare login password with hashed one
userSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password) return false;
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
