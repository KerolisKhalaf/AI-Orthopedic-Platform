import mongoose, { Document, Schema } from 'mongoose';

export interface IAuditLog extends Document {
  _id: string;
  action: string;
  resource: string;
  resourceId: string;
  userId: string;
  userRole: 'admin' | 'doctor' | 'patient';
  ipAddress: string;
  userAgent: string;
  requestId: string;
  changes?: {
    before?: Record<string, any>;
    after?: Record<string, any>;
  };
  metadata?: Record<string, any>;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
}

const AuditLogSchema = new Schema<IAuditLog>({
  action: {
    type: String,
    required: true,
    trim: true,
    enum: [
      'create', 'read', 'update', 'delete',
      'login', 'logout', 'password_change', 'email_verification',
      'file_upload', 'file_download', 'file_delete',
      'appointment_create', 'appointment_update', 'appointment_cancel',
      'prescription_create', 'prescription_update',
      'ai_analysis_request', 'ai_analysis_complete',
      'payment_process', 'payment_refund',
      'security_violation', 'data_export', 'data_import',
    ],
  },
  resource: {
    type: String,
    required: true,
    trim: true,
    enum: [
      'user', 'patient', 'doctor', 'appointment', 'file',
      'prescription', 'payment', 'ai_analysis', 'system',
    ],
  },
  resourceId: {
    type: String,
    required: true,
    trim: true,
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  userRole: {
    type: String,
    required: true,
    enum: ['admin', 'doctor', 'patient'],
  },
  ipAddress: {
    type: String,
    required: true,
    trim: true,
  },
  userAgent: {
    type: String,
    required: true,
    trim: true,
  },
  requestId: {
    type: String,
    required: true,
    trim: true,
  },
  changes: {
    before: {
      type: Schema.Types.Mixed,
    },
    after: {
      type: Schema.Types.Mixed,
    },
  },
  metadata: {
    type: Schema.Types.Mixed,
  },
  severity: {
    type: String,
    required: true,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'low',
  },
  timestamp: {
    type: Date,
    default: Date.now,
    required: true,
  },
}, {
  timestamps: false, // We use custom timestamp field
});

// Indexes for performance
AuditLogSchema.index({ userId: 1 });
AuditLogSchema.index({ resource: 1, resourceId: 1 });
AuditLogSchema.index({ action: 1 });
AuditLogSchema.index({ userRole: 1 });
AuditLogSchema.index({ severity: 1 });
AuditLogSchema.index({ timestamp: -1 });
AuditLogSchema.index({ requestId: 1 });

// Compound indexes for common queries
AuditLogSchema.index({ userId: 1, timestamp: -1 });
AuditLogSchema.index({ resource: 1, action: 1, timestamp: -1 });
AuditLogSchema.index({ userRole: 1, severity: 1, timestamp: -1 });

// TTL index for automatic cleanup (retain logs for 7 years)
AuditLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: 220752000 }); // 7 years

// Virtual for user details
AuditLogSchema.virtual('user', {
  ref: 'User',
  localField: 'userId',
  foreignField: '_id',
  justOne: true,
});

// Static methods
AuditLogSchema.statics.findByUser = function(userId: string, limit: number = 100) {
  return this.find({ userId })
    .sort({ timestamp: -1 })
    .limit(limit);
};

AuditLogSchema.statics.findByResource = function(resource: string, resourceId: string) {
  return this.find({ resource, resourceId })
    .sort({ timestamp: -1 });
};

AuditLogSchema.statics.findByAction = function(action: string, startDate?: Date, endDate?: Date) {
  const query: any = { action };
  if (startDate && endDate) {
    query.timestamp = { $gte: startDate, $lte: endDate };
  }
  return this.find(query).sort({ timestamp: -1 });
};

AuditLogSchema.statics.findBySeverity = function(severity: string, startDate?: Date, endDate?: Date) {
  const query: any = { severity };
  if (startDate && endDate) {
    query.timestamp = { $gte: startDate, $lte: endDate };
  }
  return this.find(query).sort({ timestamp: -1 });
};

AuditLogSchema.statics.getAuditStats = function(startDate: Date, endDate: Date) {
  return this.aggregate([
    {
      $match: {
        timestamp: { $gte: startDate, $lte: endDate },
      },
    },
    {
      $group: {
        _id: {
          action: '$action',
          resource: '$resource',
          severity: '$severity',
        },
        count: { $sum: 1 },
        uniqueUsers: { $addToSet: '$userId' },
      },
    },
    {
      $group: {
        _id: '$_id.action',
        totalCount: { $sum: '$count' },
        uniqueUsers: { $sum: { $size: '$uniqueUsers' } },
        resources: {
          $push: {
            resource: '$_id.resource',
            count: '$count',
            severity: '$_id.severity',
          },
        },
      },
    },
    {
      $sort: { totalCount: -1 },
    },
  ]);
};

AuditLogSchema.statics.getSecurityEvents = function(startDate: Date, endDate: Date) {
  return this.find({
    timestamp: { $gte: startDate, $lte: endDate },
    severity: { $in: ['high', 'critical'] },
    action: { $in: ['security_violation', 'login', 'password_change'] },
  }).sort({ timestamp: -1 });
};

AuditLogSchema.statics.getUserActivity = function(userId: string, startDate: Date, endDate: Date) {
  return this.find({
    userId,
    timestamp: { $gte: startDate, $lte: endDate },
  }).sort({ timestamp: -1 });
};

export const AuditLog = mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
export default AuditLog;
