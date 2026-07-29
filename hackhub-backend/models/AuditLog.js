const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    action: { type: String, required: true }, // e.g. "USER_ROLE_CHANGED", "USER_BLOCKED", "USER_DELETED", "HACKATHON_TAKEDOWN", "PASSWORD_RESET"
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: { type: String, required: true }, // e.g. "User", "Hackathon"
    targetId: { type: mongoose.Schema.Types.ObjectId },
    targetName: { type: String, default: '' },
    details: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AuditLog', auditLogSchema);
