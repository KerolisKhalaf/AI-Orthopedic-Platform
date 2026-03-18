import mongoose, { Document, Schema } from 'mongoose';

export interface IAppointment extends Document {
  _id: string;
  patientId: string;
  doctorId: string;
  appointmentNumber: string;
  type: 'consultation' | 'follow-up' | 'emergency' | 'surgery';
  status: 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
  scheduledAt: Date;
  duration: number; // in minutes
  timezone: string;
  location: {
    type: 'clinic' | 'telemedicine' | 'home';
    address?: string;
    meetingLink?: string;
  };
  symptoms: string[];
  notes?: string;
  diagnosis?: string;
  prescription?: string[];
  followUpDate?: Date;
  cost: number;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  paymentMethod?: 'card' | 'cash' | 'insurance';
  cancellationReason?: string;
  cancelledAt?: Date;
  cancelledBy?: string;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AppointmentSchema = new Schema<IAppointment>({
  patientId: {
    type: Schema.Types.ObjectId,
    ref: 'Patient',
    required: true,
  },
  doctorId: {
    type: Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true,
  },
  appointmentNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
  },
  type: {
    type: String,
    required: true,
    enum: ['consultation', 'follow-up', 'emergency', 'surgery'],
    default: 'consultation',
  },
  status: {
    type: String,
    required: true,
    enum: ['scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'],
    default: 'scheduled',
  },
  scheduledAt: {
    type: Date,
    required: true,
  },
  duration: {
    type: Number,
    required: true,
    default: 30, // 30 minutes default
    min: 15,
    max: 240, // 4 hours max
  },
  timezone: {
    type: String,
    required: true,
    default: 'UTC',
  },
  location: {
    type: {
      type: String,
      required: true,
      enum: ['clinic', 'telemedicine', 'home'],
    },
    address: {
      type: String,
      trim: true,
    },
    meetingLink: {
      type: String,
      trim: true,
    },
  },
  symptoms: [{
    type: String,
    trim: true,
  }],
  notes: {
    type: String,
    maxlength: 2000,
    trim: true,
  },
  diagnosis: {
    type: String,
    maxlength: 1000,
    trim: true,
  },
  prescription: [{
    type: String,
    trim: true,
  }],
  followUpDate: {
    type: Date,
  },
  cost: {
    type: Number,
    required: true,
    min: 0,
  },
  paymentStatus: {
    type: String,
    required: true,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending',
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'cash', 'insurance'],
  },
  cancellationReason: {
    type: String,
    trim: true,
  },
  cancelledAt: {
    type: Date,
  },
  cancelledBy: {
    type: String,
    enum: ['patient', 'doctor', 'admin', 'system'],
  },
  completedAt: {
    type: Date,
  },
}, {
  timestamps: true,
});

// Indexes
AppointmentSchema.index({ patientId: 1 });
AppointmentSchema.index({ doctorId: 1 });
AppointmentSchema.index({ appointmentNumber: 1 });
AppointmentSchema.index({ status: 1 });
AppointmentSchema.index({ scheduledAt: 1 });
AppointmentSchema.index({ type: 1 });
AppointmentSchema.index({ createdAt: -1 });

// Compound indexes for common queries
AppointmentSchema.index({ doctorId: 1, scheduledAt: 1 });
AppointmentSchema.index({ patientId: 1, status: 1 });
AppointmentSchema.index({ status: 1, scheduledAt: 1 });

// Pre-save middleware to generate appointment number
AppointmentSchema.pre('save', function(this: IAppointment, next) {
  if (!this.appointmentNumber) {
    // Generate unique appointment number: APT + timestamp + random
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 4);
    this.appointmentNumber = `APT${timestamp}${random}`.toUpperCase();
  }
  next();
});

// Virtual for patient details
AppointmentSchema.virtual('patient', {
  ref: 'Patient',
  localField: 'patientId',
  foreignField: '_id',
  justOne: true,
});

// Virtual for doctor details
AppointmentSchema.virtual('doctor', {
  ref: 'Doctor',
  localField: 'doctorId',
  foreignField: '_id',
  justOne: true,
});

// Instance methods
AppointmentSchema.methods.canBeCancelled = function(): boolean {
  const now = new Date();
  const appointmentTime = new Date(this.scheduledAt);
  const hoursUntilAppointment = (appointmentTime.getTime() - now.getTime()) / (1000 * 60 * 60);
  
  return this.status === 'scheduled' || this.status === 'confirmed' && hoursUntilAppointment > 2;
};

AppointmentSchema.methods.isUpcoming = function(): boolean {
  return new Date(this.scheduledAt) > new Date() && 
         ['scheduled', 'confirmed'].includes(this.status);
};

// Static methods
AppointmentSchema.statics.findByAppointmentNumber = function(appointmentNumber: string) {
  return this.findOne({ appointmentNumber: appointmentNumber.toUpperCase() });
};

AppointmentSchema.statics.findUpcomingAppointments = function(doctorId: string, startDate: Date, endDate: Date) {
  return this.find({
    doctorId,
    scheduledAt: { $gte: startDate, $lte: endDate },
    status: { $in: ['scheduled', 'confirmed'] },
  }).sort({ scheduledAt: 1 });
};

AppointmentSchema.statics.findPatientAppointments = function(patientId: string, status?: string) {
  const query: any = { patientId };
  if (status) {
    query.status = status;
  }
  return this.find(query).sort({ scheduledAt: -1 });
};

AppointmentSchema.statics.getAppointmentStats = function(doctorId: string, startDate: Date, endDate: Date) {
  return this.aggregate([
    {
      $match: {
        doctorId: new mongoose.Types.ObjectId(doctorId),
        scheduledAt: { $gte: startDate, $lte: endDate },
      },
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalRevenue: { $sum: '$cost' },
      },
    },
  ]);
};

export const Appointment = mongoose.model<IAppointment>('Appointment', AppointmentSchema);
export default Appointment;
