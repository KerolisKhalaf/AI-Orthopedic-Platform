import mongoose, { Document, Schema } from 'mongoose';

export interface IPatient extends Document {
  _id: string;
  userId: string;
  patientId: string; // Unique patient identifier
  medicalHistory: {
    conditions: string[];
    medications: string[];
    allergies: string[];
    surgeries: string[];
  };
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
    email?: string;
  };
  insurance: {
    provider: string;
    policyNumber: string;
    expiryDate?: Date;
  };
  preferences: {
    language: string;
    timezone: string;
    notifications: {
      email: boolean;
      sms: boolean;
      push: boolean;
    };
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PatientSchema = new Schema<IPatient>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  patientId: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
  },
  medicalHistory: {
    conditions: [{
      type: String,
      trim: true,
    }],
    medications: [{
      type: String,
      trim: true,
    }],
    allergies: [{
      type: String,
      trim: true,
    }],
    surgeries: [{
      type: String,
      trim: true,
    }],
  },
  emergencyContact: {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    relationship: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
  },
  insurance: {
    provider: {
      type: String,
      trim: true,
    },
    policyNumber: {
      type: String,
      trim: true,
    },
    expiryDate: {
      type: Date,
    },
  },
  preferences: {
    language: {
      type: String,
      default: 'en',
    },
    timezone: {
      type: String,
      default: 'UTC',
    },
    notifications: {
      email: {
        type: Boolean,
        default: true,
      },
      sms: {
        type: Boolean,
        default: true,
      },
      push: {
        type: Boolean,
        default: true,
      },
    },
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Indexes
PatientSchema.index({ userId: 1 });
PatientSchema.index({ patientId: 1 });
PatientSchema.index({ isActive: 1 });

// Pre-save middleware to generate patient ID
PatientSchema.pre('save', function(this: IPatient, next) {
  if (!this.patientId) {
    // Generate unique patient ID: PAT + timestamp + random
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    this.patientId = `PAT${timestamp}${random}`.toUpperCase();
  }
  next();
});

// Virtual for user details
PatientSchema.virtual('user', {
  ref: 'User',
  localField: 'userId',
  foreignField: '_id',
  justOne: true,
});

// Static methods
PatientSchema.statics.findByPatientId = function(patientId: string) {
  return this.findOne({ patientId: patientId.toUpperCase() });
};

PatientSchema.statics.findActivePatients = function() {
  return this.find({ isActive: true });
};

export const Patient = mongoose.model<IPatient>('Patient', PatientSchema);
export default Patient;
