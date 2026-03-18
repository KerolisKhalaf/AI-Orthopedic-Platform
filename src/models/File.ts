import mongoose, { Document, Schema } from 'mongoose';

export interface IFile extends Document {
  _id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  path: string;
  url: string;
  bucket: string;
  key: string;
  uploadedBy: string;
  patientId?: string;
  appointmentId?: string;
  category: 'xray' | 'mri' | 'ct' | 'ultrasound' | 'lab' | 'prescription' | 'report' | 'other';
  tags: string[];
  isProcessed: boolean;
  processingStatus: 'pending' | 'processing' | 'completed' | 'failed';
  processingError?: string;
  aiAnalysis?: {
    modelVersion: string;
    confidence: number;
    findings: string[];
    recommendations: string[];
    processedAt: Date;
  };
  encryptionKey?: string;
  checksum: string;
  isAnonymized: boolean;
  retentionDate?: Date;
  isDeleted: boolean;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const FileSchema = new Schema<IFile>({
  filename: {
    type: String,
    required: true,
    trim: true,
  },
  originalName: {
    type: String,
    required: true,
    trim: true,
  },
  mimeType: {
    type: String,
    required: true,
  },
  size: {
    type: Number,
    required: true,
    min: 0,
  },
  path: {
    type: String,
    required: true,
    trim: true,
  },
  url: {
    type: String,
    required: true,
    trim: true,
  },
  bucket: {
    type: String,
    required: true,
    trim: true,
  },
  key: {
    type: String,
    required: true,
    trim: true,
  },
  uploadedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  patientId: {
    type: Schema.Types.ObjectId,
    ref: 'Patient',
  },
  appointmentId: {
    type: Schema.Types.ObjectId,
    ref: 'Appointment',
  },
  category: {
    type: String,
    required: true,
    enum: ['xray', 'mri', 'ct', 'ultrasound', 'lab', 'prescription', 'report', 'other'],
  },
  tags: [{
    type: String,
    trim: true,
  }],
  isProcessed: {
    type: Boolean,
    default: false,
  },
  processingStatus: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending',
  },
  processingError: {
    type: String,
    trim: true,
  },
  aiAnalysis: {
    modelVersion: {
      type: String,
      trim: true,
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
    },
    findings: [{
      type: String,
      trim: true,
    }],
    recommendations: [{
      type: String,
      trim: true,
    }],
    processedAt: {
      type: Date,
    },
  },
  encryptionKey: {
    type: String,
    trim: true,
  },
  checksum: {
    type: String,
    required: true,
    trim: true,
  },
  isAnonymized: {
    type: Boolean,
    default: false,
  },
  retentionDate: {
    type: Date,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
  deletedAt: {
    type: Date,
  },
}, {
  timestamps: true,
});

// Indexes
FileSchema.index({ uploadedBy: 1 });
FileSchema.index({ patientId: 1 });
FileSchema.index({ appointmentId: 1 });
FileSchema.index({ category: 1 });
FileSchema.index({ processingStatus: 1 });
FileSchema.index({ isProcessed: 1 });
FileSchema.index({ isDeleted: 1 });
FileSchema.index({ createdAt: -1 });

// Compound indexes
FileSchema.index({ patientId: 1, category: 1 });
FileSchema.index({ appointmentId: 1, category: 1 });
FileSchema.index({ uploadedBy: 1, isDeleted: 1 });

// Virtual for uploader details
FileSchema.virtual('uploader', {
  ref: 'User',
  localField: 'uploadedBy',
  foreignField: '_id',
  justOne: true,
});

// Virtual for patient details
FileSchema.virtual('patient', {
  ref: 'Patient',
  localField: 'patientId',
  foreignField: '_id',
  justOne: true,
});

// Virtual for appointment details
FileSchema.virtual('appointment', {
  ref: 'Appointment',
  localField: 'appointmentId',
  foreignField: '_id',
  justOne: true,
});

// Instance methods
FileSchema.methods.isImage = function(): boolean {
  return this.mimeType.startsWith('image/');
};

FileSchema.methods.isVideo = function(): boolean {
  return this.mimeType.startsWith('video/');
};

FileSchema.methods.isDocument = function(): boolean {
  return this.mimeType.startsWith('application/pdf') || 
         this.mimeType.startsWith('application/msword') ||
         this.mimeType.startsWith('application/vnd.openxmlformats-officedocument');
};

FileSchema.methods.getFileExtension = function(): string {
  return this.originalName.split('.').pop()?.toLowerCase() || '';
};

FileSchema.methods.canBeProcessed = function(): boolean {
  return this.isImage() && 
         this.processingStatus === 'pending' && 
         !this.isProcessed;
};

// Static methods
FileSchema.statics.findByPatient = function(patientId: string) {
  return this.find({ patientId, isDeleted: false }).sort({ createdAt: -1 });
};

FileSchema.statics.findByAppointment = function(appointmentId: string) {
  return this.find({ appointmentId, isDeleted: false }).sort({ createdAt: -1 });
};

FileSchema.statics.findByCategory = function(category: string) {
  return this.find({ category, isDeleted: false }).sort({ createdAt: -1 });
};

FileSchema.statics.findPendingProcessing = function() {
  return this.find({ 
    processingStatus: 'pending', 
    isProcessed: false,
    isDeleted: false 
  });
};

FileSchema.statics.getStorageStats = function() {
  return this.aggregate([
    { $match: { isDeleted: false } },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        totalSize: { $sum: '$size' },
      },
    },
  ]);
};

export const File = mongoose.model<IFile>('File', FileSchema);
export default File;
