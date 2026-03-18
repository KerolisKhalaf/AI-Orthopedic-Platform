import mongoose, { Document, Schema } from 'mongoose';

export interface IDoctor extends Document {
  _id: string;
  userId: string;
  licenseNumber: string;
  specialization: string;
  qualifications: string[];
  experience: number;
  consultationFee: number;
  bio?: string;
  languages: string[];
  availability: {
    monday: { start: string; end: string; isAvailable: boolean };
    tuesday: { start: string; end: string; isAvailable: boolean };
    wednesday: { start: string; end: string; isAvailable: boolean };
    thursday: { start: string; end: string; isAvailable: boolean };
    friday: { start: string; end: string; isAvailable: boolean };
    saturday: { start: string; end: string; isAvailable: boolean };
    sunday: { start: string; end: string; isAvailable: boolean };
  };
  rating: {
    average: number;
    count: number;
  };
  isVerified: boolean;
  isOnline: boolean;
  lastActiveAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const DoctorSchema = new Schema<IDoctor>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  licenseNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  specialization: {
    type: String,
    required: true,
    trim: true,
  },
  qualifications: [{
    type: String,
    trim: true,
  }],
  experience: {
    type: Number,
    required: true,
    min: 0,
    max: 50,
  },
  consultationFee: {
    type: Number,
    required: true,
    min: 0,
  },
  bio: {
    type: String,
    maxlength: 1000,
    trim: true,
  },
  languages: [{
    type: String,
    trim: true,
  }],
  availability: {
    monday: {
      start: { type: String, default: '09:00' },
      end: { type: String, default: '17:00' },
      isAvailable: { type: Boolean, default: true },
    },
    tuesday: {
      start: { type: String, default: '09:00' },
      end: { type: String, default: '17:00' },
      isAvailable: { type: Boolean, default: true },
    },
    wednesday: {
      start: { type: String, default: '09:00' },
      end: { type: String, default: '17:00' },
      isAvailable: { type: Boolean, default: true },
    },
    thursday: {
      start: { type: String, default: '09:00' },
      end: { type: String, default: '17:00' },
      isAvailable: { type: Boolean, default: true },
    },
    friday: {
      start: { type: String, default: '09:00' },
      end: { type: String, default: '17:00' },
      isAvailable: { type: Boolean, default: true },
    },
    saturday: {
      start: { type: String, default: '09:00' },
      end: { type: String, default: '17:00' },
      isAvailable: { type: Boolean, default: false },
    },
    sunday: {
      start: { type: String, default: '09:00' },
      end: { type: String, default: '17:00' },
      isAvailable: { type: Boolean, default: false },
    },
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    count: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  isOnline: {
    type: Boolean,
    default: false,
  },
  lastActiveAt: {
    type: Date,
  },
}, {
  timestamps: true,
});

// Indexes
DoctorSchema.index({ userId: 1 });
DoctorSchema.index({ licenseNumber: 1 });
DoctorSchema.index({ specialization: 1 });
DoctorSchema.index({ isVerified: 1 });
DoctorSchema.index({ isOnline: 1 });
DoctorSchema.index({ 'rating.average': -1 });

// Virtual for full name (populated from User)
DoctorSchema.virtual('user', {
  ref: 'User',
  localField: 'userId',
  foreignField: '_id',
  justOne: true,
});

// Static methods
DoctorSchema.statics.findBySpecialization = function(specialization: string) {
  return this.find({ specialization, isVerified: true, isOnline: true });
};

DoctorSchema.statics.findAvailableDoctors = function() {
  return this.find({ isVerified: true, isOnline: true });
};

DoctorSchema.statics.findTopRated = function(limit: number = 10) {
  return this.find({ isVerified: true })
    .sort({ 'rating.average': -1, 'rating.count': -1 })
    .limit(limit);
};

export const Doctor = mongoose.model<IDoctor>('Doctor', DoctorSchema);
export default Doctor;
