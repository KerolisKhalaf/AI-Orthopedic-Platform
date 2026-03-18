import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'BoniCare Backend API',
      version: '1.0.0',
      description: 'A comprehensive backend API for the BoniCare orthopedic patients platform',
      contact: {
        name: 'BoniCare Development Team',
        email: 'dev@bonicare.com',
        url: 'https://bonicare.com',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
      {
        url: 'https://api.bonicare.com',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
        apiKey: {
          type: 'apiKey',
          in: 'header',
          name: 'X-API-Key',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'objectId',
              description: 'User ID',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
            },
            firstName: {
              type: 'string',
              description: 'User first name',
            },
            lastName: {
              type: 'string',
              description: 'User last name',
            },
            role: {
              type: 'string',
              enum: ['admin', 'doctor', 'patient'],
              description: 'User role',
            },
            isActive: {
              type: 'boolean',
              description: 'User active status',
            },
            isEmailVerified: {
              type: 'boolean',
              description: 'Email verification status',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'User creation date',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'User last update date',
            },
          },
        },
        Doctor: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'objectId',
              description: 'Doctor ID',
            },
            userId: {
              type: 'string',
              format: 'objectId',
              description: 'Associated user ID',
            },
            licenseNumber: {
              type: 'string',
              description: 'Medical license number',
            },
            specialization: {
              type: 'string',
              description: 'Medical specialization',
            },
            qualifications: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'Professional qualifications',
            },
            experience: {
              type: 'number',
              description: 'Years of experience',
            },
            consultationFee: {
              type: 'number',
              description: 'Consultation fee',
            },
            bio: {
              type: 'string',
              description: 'Doctor biography',
            },
            languages: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'Spoken languages',
            },
            rating: {
              type: 'object',
              properties: {
                average: {
                  type: 'number',
                  description: 'Average rating',
                },
                count: {
                  type: 'number',
                  description: 'Number of ratings',
                },
              },
            },
            isVerified: {
              type: 'boolean',
              description: 'Verification status',
            },
            isOnline: {
              type: 'boolean',
              description: 'Online status',
            },
          },
        },
        Patient: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'objectId',
              description: 'Patient ID',
            },
            userId: {
              type: 'string',
              format: 'objectId',
              description: 'Associated user ID',
            },
            patientId: {
              type: 'string',
              description: 'Unique patient identifier',
            },
            medicalHistory: {
              type: 'object',
              properties: {
                conditions: {
                  type: 'array',
                  items: {
                    type: 'string',
                  },
                },
                medications: {
                  type: 'array',
                  items: {
                    type: 'string',
                  },
                },
                allergies: {
                  type: 'array',
                  items: {
                    type: 'string',
                  },
                },
                surgeries: {
                  type: 'array',
                  items: {
                    type: 'string',
                  },
                },
              },
            },
            emergencyContact: {
              type: 'object',
              properties: {
                name: {
                  type: 'string',
                },
                relationship: {
                  type: 'string',
                },
                phone: {
                  type: 'string',
                },
                email: {
                  type: 'string',
                  format: 'email',
                },
              },
            },
            preferences: {
              type: 'object',
              properties: {
                language: {
                  type: 'string',
                },
                timezone: {
                  type: 'string',
                },
                notifications: {
                  type: 'object',
                  properties: {
                    email: {
                      type: 'boolean',
                    },
                    sms: {
                      type: 'boolean',
                    },
                    push: {
                      type: 'boolean',
                    },
                  },
                },
              },
            },
          },
        },
        Appointment: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'objectId',
              description: 'Appointment ID',
            },
            patientId: {
              type: 'string',
              format: 'objectId',
              description: 'Patient ID',
            },
            doctorId: {
              type: 'string',
              format: 'objectId',
              description: 'Doctor ID',
            },
            appointmentNumber: {
              type: 'string',
              description: 'Unique appointment number',
            },
            type: {
              type: 'string',
              enum: ['consultation', 'follow-up', 'emergency', 'surgery'],
              description: 'Appointment type',
            },
            status: {
              type: 'string',
              enum: ['scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'],
              description: 'Appointment status',
            },
            scheduledAt: {
              type: 'string',
              format: 'date-time',
              description: 'Scheduled date and time',
            },
            duration: {
              type: 'number',
              description: 'Appointment duration in minutes',
            },
            location: {
              type: 'object',
              properties: {
                type: {
                  type: 'string',
                  enum: ['clinic', 'telemedicine', 'home'],
                },
                address: {
                  type: 'string',
                },
                meetingLink: {
                  type: 'string',
                },
              },
            },
            symptoms: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'Patient symptoms',
            },
            notes: {
              type: 'string',
              description: 'Additional notes',
            },
            diagnosis: {
              type: 'string',
              description: 'Medical diagnosis',
            },
            prescription: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'Prescribed medications',
            },
            cost: {
              type: 'number',
              description: 'Appointment cost',
            },
            paymentStatus: {
              type: 'string',
              enum: ['pending', 'paid', 'refunded'],
              description: 'Payment status',
            },
          },
        },
        File: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'objectId',
              description: 'File ID',
            },
            filename: {
              type: 'string',
              description: 'File name',
            },
            originalName: {
              type: 'string',
              description: 'Original file name',
            },
            mimeType: {
              type: 'string',
              description: 'File MIME type',
            },
            size: {
              type: 'number',
              description: 'File size in bytes',
            },
            category: {
              type: 'string',
              enum: ['xray', 'mri', 'ct', 'ultrasound', 'lab', 'prescription', 'report', 'other'],
              description: 'File category',
            },
            tags: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'File tags',
            },
            isProcessed: {
              type: 'boolean',
              description: 'Processing status',
            },
            processingStatus: {
              type: 'string',
              enum: ['pending', 'processing', 'completed', 'failed'],
              description: 'Processing status',
            },
            aiAnalysis: {
              type: 'object',
              properties: {
                modelVersion: {
                  type: 'string',
                },
                confidence: {
                  type: 'number',
                  minimum: 0,
                  maximum: 1,
                },
                findings: {
                  type: 'array',
                  items: {
                    type: 'string',
                  },
                },
                recommendations: {
                  type: 'array',
                  items: {
                    type: 'string',
                  },
                },
                processedAt: {
                  type: 'string',
                  format: 'date-time',
                },
              },
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'File upload date',
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              description: 'Error message',
            },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: {
                    type: 'string',
                  },
                  message: {
                    type: 'string',
                  },
                },
              },
              description: 'Validation errors',
            },
          },
        },
        Success: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            message: {
              type: 'string',
              description: 'Success message',
            },
            data: {
              type: 'object',
              description: 'Response data',
            },
          },
        },
      },
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and authorization',
      },
      {
        name: 'Patients',
        description: 'Patient management and operations',
      },
      {
        name: 'Doctors',
        description: 'Doctor management and operations',
      },
      {
        name: 'Appointments',
        description: 'Appointment booking and management',
      },
      {
        name: 'Files',
        description: 'File upload and management',
      },
      {
        name: 'AI',
        description: 'AI analysis and processing',
      },
      {
        name: 'Dashboard',
        description: 'Dashboard and analytics',
      },
      {
        name: 'Health',
        description: 'Health check endpoints',
      },
    ],
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts'],
};

const specs = swaggerJsdoc(options);

export const swaggerSetup = (app: Express): void => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
    explorer: true,
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'BoniCare API Documentation',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      docExpansion: 'none',
      filter: true,
      showExtensions: true,
      showCommonExtensions: true,
    },
  }));
};

export default specs;
