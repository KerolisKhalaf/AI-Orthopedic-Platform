import { Request, Response, NextFunction } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { logger } from '@/utils/logger';

export const validateRequest = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    logger.warn('Validation errors:', {
      errors: errors.array(),
      requestId: (req as any).requestId,
    });

    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
    return;
  }
  
  next();
};

// User validation rules
export const validateUserRegistration = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must be at least 8 characters with uppercase, lowercase, number and special character'),
  body('firstName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  body('lastName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  body('phone')
    .optional()
    .isMobilePhone()
    .withMessage('Please provide a valid phone number'),
  body('dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid date of birth'),
  body('gender')
    .optional()
    .isIn(['male', 'female', 'other'])
    .withMessage('Gender must be male, female, or other'),
  validateRequest,
];

export const validateUserLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  validateRequest,
];

export const validatePasswordChange = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('New password must be at least 8 characters with uppercase, lowercase, number and special character'),
  validateRequest,
];

// Doctor validation rules
export const validateDoctorProfile = [
  body('licenseNumber')
    .trim()
    .isLength({ min: 5, max: 20 })
    .withMessage('License number must be between 5 and 20 characters'),
  body('specialization')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Specialization must be between 2 and 100 characters'),
  body('qualifications')
    .isArray({ min: 1 })
    .withMessage('At least one qualification is required'),
  body('qualifications.*')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Each qualification must be between 2 and 200 characters'),
  body('experience')
    .isInt({ min: 0, max: 50 })
    .withMessage('Experience must be between 0 and 50 years'),
  body('consultationFee')
    .isFloat({ min: 0 })
    .withMessage('Consultation fee must be a positive number'),
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Bio must not exceed 1000 characters'),
  body('languages')
    .isArray({ min: 1 })
    .withMessage('At least one language is required'),
  body('languages.*')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Each language must be between 2 and 50 characters'),
  validateRequest,
];

// Patient validation rules
export const validatePatientProfile = [
  body('medicalHistory.conditions')
    .optional()
    .isArray()
    .withMessage('Conditions must be an array'),
  body('medicalHistory.medications')
    .optional()
    .isArray()
    .withMessage('Medications must be an array'),
  body('medicalHistory.allergies')
    .optional()
    .isArray()
    .withMessage('Allergies must be an array'),
  body('medicalHistory.surgeries')
    .optional()
    .isArray()
    .withMessage('Surgeries must be an array'),
  body('emergencyContact.name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Emergency contact name must be between 2 and 100 characters'),
  body('emergencyContact.relationship')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Emergency contact relationship must be between 2 and 50 characters'),
  body('emergencyContact.phone')
    .isMobilePhone()
    .withMessage('Emergency contact phone must be a valid phone number'),
  body('emergencyContact.email')
    .optional()
    .isEmail()
    .withMessage('Emergency contact email must be valid'),
  validateRequest,
];

// Appointment validation rules
export const validateAppointmentBooking = [
  body('doctorId')
    .isMongoId()
    .withMessage('Valid doctor ID is required'),
  body('type')
    .isIn(['consultation', 'follow-up', 'emergency', 'surgery'])
    .withMessage('Invalid appointment type'),
  body('scheduledAt')
    .isISO8601()
    .withMessage('Valid scheduled date is required'),
  body('duration')
    .optional()
    .isInt({ min: 15, max: 240 })
    .withMessage('Duration must be between 15 and 240 minutes'),
  body('location.type')
    .isIn(['clinic', 'telemedicine', 'home'])
    .withMessage('Invalid location type'),
  body('location.address')
    .optional()
    .trim()
    .isLength({ min: 10, max: 200 })
    .withMessage('Address must be between 10 and 200 characters'),
  body('symptoms')
    .isArray({ min: 1 })
    .withMessage('At least one symptom is required'),
  body('symptoms.*')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Each symptom must be between 2 and 100 characters'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Notes must not exceed 2000 characters'),
  validateRequest,
];

// File validation rules
export const validateFileUpload = [
  body('category')
    .isIn(['xray', 'mri', 'ct', 'ultrasound', 'lab', 'prescription', 'report', 'other'])
    .withMessage('Invalid file category'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('tags.*')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Each tag must be between 2 and 50 characters'),
  validateRequest,
];

// ID validation
export const validateObjectId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format'),
  validateRequest,
];

// Pagination validation
export const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('sort')
    .optional()
    .isIn(['createdAt', '-createdAt', 'updatedAt', '-updatedAt'])
    .withMessage('Invalid sort field'),
  validateRequest,
];

// Search validation
export const validateSearch = [
  query('q')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Search query must be between 2 and 100 characters'),
  validateRequest,
];
