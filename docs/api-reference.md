# BoniCare Backend API Reference

## Base URL
- **Development**: `http://localhost:3000`
- **Staging**: `https://api-staging.bonicare.com`
- **Production**: `https://api.bonicare.com`

## Authentication

All API requests require authentication using JWT tokens in the Authorization header:

```http
Authorization: Bearer <access_token>
```

## Response Format

All API responses follow a consistent format:

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    // Response data
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "fieldName",
      "message": "Validation error message"
    }
  ]
}
```

## Status Codes

| Code | Description |
|------|-------------|
| 200  | OK - Request successful |
| 201  | Created - Resource created successfully |
| 400  | Bad Request - Invalid request data |
| 401  | Unauthorized - Authentication required |
| 403  | Forbidden - Insufficient permissions |
| 404  | Not Found - Resource not found |
| 409  | Conflict - Resource already exists |
| 422  | Unprocessable Entity - Validation error |
| 429  | Too Many Requests - Rate limit exceeded |
| 500  | Internal Server Error - Server error |

## Authentication Endpoints

### Register User
```http
POST /api/v1/auth/register
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "dateOfBirth": "1990-01-01",
  "gender": "male",
  "role": "patient"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "patient",
      "isActive": true,
      "isEmailVerified": false,
      "createdAt": "2024-01-15T10:30:00Z"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "expiresIn": 900
    }
  }
}
```

### Login User
```http
POST /api/v1/auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "patient",
      "isActive": true,
      "isEmailVerified": true,
      "lastLoginAt": "2024-01-15T10:30:00Z"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "expiresIn": 900
    }
  }
}
```

### Refresh Token
```http
POST /api/v1/auth/refresh
```

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 900
  }
}
```

### Logout User
```http
POST /api/v1/auth/logout
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

## Patient Endpoints

### Get Patient Profile
```http
GET /api/v1/patients/profile
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "patient@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "patient"
    },
    "patient": {
      "id": "507f1f77bcf86cd799439012",
      "patientId": "PAT123456789",
      "medicalHistory": {
        "conditions": ["Diabetes", "Hypertension"],
        "medications": ["Metformin", "Lisinopril"],
        "allergies": ["Penicillin"],
        "surgeries": ["Appendectomy"]
      },
      "emergencyContact": {
        "name": "Jane Doe",
        "relationship": "Spouse",
        "phone": "+1234567890",
        "email": "jane@example.com"
      }
    }
  }
}
```

### Update Patient Profile
```http
PUT /api/v1/patients/profile
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "medicalHistory": {
    "conditions": ["Diabetes", "Hypertension", "Arthritis"],
    "medications": ["Metformin", "Lisinopril", "Ibuprofen"],
    "allergies": ["Penicillin", "Shellfish"],
    "surgeries": ["Appendectomy", "Knee Surgery"]
  },
  "emergencyContact": {
    "name": "Jane Doe",
    "relationship": "Spouse",
    "phone": "+1234567890",
    "email": "jane@example.com"
  }
}
```

### Get Patient Appointments
```http
GET /api/v1/patients/appointments?page=1&limit=10&status=scheduled
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "appointments": [
      {
        "id": "507f1f77bcf86cd799439013",
        "appointmentNumber": "APT123456789",
        "doctor": {
          "id": "507f1f77bcf86cd799439014",
          "name": "Dr. Jane Smith",
          "specialization": "Orthopedic Surgery"
        },
        "type": "consultation",
        "status": "scheduled",
        "scheduledAt": "2024-01-20T14:30:00Z",
        "duration": 30,
        "location": {
          "type": "telemedicine",
          "meetingLink": "https://meet.example.com/room123"
        },
        "symptoms": ["Back pain", "Limited mobility"],
        "cost": 200
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1,
      "pages": 1
    }
  }
}
```

## Doctor Endpoints

### Get Doctor Profile
```http
GET /api/v1/doctors/profile
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439014",
      "email": "doctor@example.com",
      "firstName": "Jane",
      "lastName": "Smith",
      "role": "doctor"
    },
    "doctor": {
      "id": "507f1f77bcf86cd799439015",
      "licenseNumber": "DOC123456",
      "specialization": "Orthopedic Surgery",
      "qualifications": ["MD", "PhD", "Board Certified"],
      "experience": 10,
      "consultationFee": 200,
      "bio": "Experienced orthopedic surgeon specializing in joint replacement surgery",
      "languages": ["English", "Spanish"],
      "rating": {
        "average": 4.8,
        "count": 150
      },
      "isVerified": true,
      "isOnline": true
    }
  }
}
```

### Update Doctor Profile
```http
PUT /api/v1/doctors/profile
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "licenseNumber": "DOC123456",
  "specialization": "Orthopedic Surgery",
  "qualifications": ["MD", "PhD", "Board Certified"],
  "experience": 10,
  "consultationFee": 200,
  "bio": "Experienced orthopedic surgeon specializing in joint replacement surgery",
  "languages": ["English", "Spanish"],
  "availability": {
    "monday": {
      "start": "09:00",
      "end": "17:00",
      "isAvailable": true
    },
    "tuesday": {
      "start": "09:00",
      "end": "17:00",
      "isAvailable": true
    }
  }
}
```

### Get Doctor Appointments
```http
GET /api/v1/doctors/appointments?page=1&limit=10&status=scheduled&date=2024-01-20
Authorization: Bearer <access_token>
```

## Appointment Endpoints

### Book Appointment
```http
POST /api/v1/appointments
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "doctorId": "507f1f77bcf86cd799439014",
  "type": "consultation",
  "scheduledAt": "2024-01-20T14:30:00Z",
  "duration": 30,
  "location": {
    "type": "telemedicine",
    "meetingLink": "https://meet.example.com/room123"
  },
  "symptoms": ["Back pain", "Limited mobility"],
  "notes": "Patient experiencing chronic back pain for 3 months"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Appointment booked successfully",
  "data": {
    "appointment": {
      "id": "507f1f77bcf86cd799439013",
      "appointmentNumber": "APT123456789",
      "patientId": "507f1f77bcf86cd799439012",
      "doctorId": "507f1f77bcf86cd799439014",
      "type": "consultation",
      "status": "scheduled",
      "scheduledAt": "2024-01-20T14:30:00Z",
      "duration": 30,
      "location": {
        "type": "telemedicine",
        "meetingLink": "https://meet.example.com/room123"
      },
      "symptoms": ["Back pain", "Limited mobility"],
      "notes": "Patient experiencing chronic back pain for 3 months",
      "cost": 200,
      "paymentStatus": "pending",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  }
}
```

### Get Appointments
```http
GET /api/v1/appointments?page=1&limit=10&status=scheduled&type=consultation
Authorization: Bearer <access_token>
```

### Update Appointment
```http
PUT /api/v1/appointments/:id
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "scheduledAt": "2024-01-21T14:30:00Z",
  "symptoms": ["Back pain", "Limited mobility", "Stiffness"],
  "notes": "Updated symptoms - patient reports increased stiffness"
}
```

### Cancel Appointment
```http
POST /api/v1/appointments/:id/cancel
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "reason": "Patient requested cancellation due to scheduling conflict"
}
```

## File Management Endpoints

### Upload File
```http
POST /api/v1/files/upload
Authorization: Bearer <access_token>
Content-Type: multipart/form-data
```

**Form Data:**
- `file`: Medical image file (JPEG, PNG, DICOM, PDF)
- `category`: File category (xray, mri, ct, ultrasound, lab, prescription, report, other)
- `tags`: Array of tags (optional)
- `patientId`: Patient ID (optional)
- `appointmentId`: Appointment ID (optional)

**Response:**
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "data": {
    "file": {
      "id": "507f1f77bcf86cd799439016",
      "filename": "xray_123456789.jpg",
      "originalName": "chest_xray.jpg",
      "mimeType": "image/jpeg",
      "size": 2048576,
      "category": "xray",
      "tags": ["chest", "xray"],
      "isProcessed": false,
      "processingStatus": "pending",
      "url": "https://storage.bonicare.com/files/xray_123456789.jpg",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  }
}
```

### Get Files
```http
GET /api/v1/files?page=1&limit=10&category=xray&patientId=507f1f77bcf86cd799439012
Authorization: Bearer <access_token>
```

### Download File
```http
GET /api/v1/files/:id/download
Authorization: Bearer <access_token>
```

### Request AI Analysis
```http
POST /api/v1/files/:id/analyze
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "analysisType": "xray",
  "options": {
    "confidence_threshold": 0.8,
    "include_explanations": true
  }
}
```

## AI Analysis Endpoints

### Request AI Analysis
```http
POST /api/v1/ai/analyze
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "fileId": "507f1f77bcf86cd799439016",
  "analysisType": "xray",
  "options": {
    "confidence_threshold": 0.8,
    "include_explanations": true
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Analysis request submitted",
  "data": {
    "analysisId": "507f1f77bcf86cd799439017",
    "status": "pending",
    "estimatedCompletionTime": "2024-01-15T10:35:00Z"
  }
}
```

### Get Analysis Results
```http
GET /api/v1/ai/analyses/:id/results
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "analysis": {
      "id": "507f1f77bcf86cd799439017",
      "fileId": "507f1f77bcf86cd799439016",
      "status": "completed",
      "modelVersion": "v1.0.0",
      "confidence": 0.92,
      "findings": [
        "No acute abnormalities detected",
        "Mild degenerative changes in the lower spine",
        "Normal lung fields"
      ],
      "recommendations": [
        "Follow up with orthopedic specialist",
        "Consider physical therapy",
        "Monitor for any changes in symptoms"
      ],
      "processedAt": "2024-01-15T10:35:00Z"
    }
  }
}
```

## Dashboard Endpoints

### Get Patient Dashboard
```http
GET /api/v1/dashboard/patient?period=month
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "upcomingAppointments": [
      {
        "id": "507f1f77bcf86cd799439013",
        "appointmentNumber": "APT123456789",
        "doctorName": "Dr. Jane Smith",
        "scheduledAt": "2024-01-20T14:30:00Z",
        "type": "consultation"
      }
    ],
    "recentFiles": [
      {
        "id": "507f1f77bcf86cd799439016",
        "filename": "chest_xray.jpg",
        "category": "xray",
        "uploadedAt": "2024-01-15T10:30:00Z"
      }
    ],
    "aiAnalyses": [
      {
        "id": "507f1f77bcf86cd799439017",
        "fileId": "507f1f77bcf86cd799439016",
        "status": "completed",
        "confidence": 0.92,
        "processedAt": "2024-01-15T10:35:00Z"
      }
    ],
    "healthMetrics": {
      "totalAppointments": 5,
      "completedAppointments": 4,
      "pendingAppointments": 1,
      "totalFiles": 12,
      "aiAnalyses": 8
    },
    "notifications": [
      {
        "id": "507f1f77bcf86cd799439018",
        "title": "Appointment Reminder",
        "message": "You have an appointment with Dr. Jane Smith tomorrow at 2:30 PM",
        "type": "appointment",
        "isRead": false,
        "createdAt": "2024-01-19T10:30:00Z"
      }
    ]
  }
}
```

### Get Doctor Dashboard
```http
GET /api/v1/dashboard/doctor?period=month
Authorization: Bearer <access_token>
```

## Health Check Endpoints

### Basic Health Check
```http
GET /health
```

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00Z",
  "uptime": 3600,
  "version": "1.0.0",
  "services": {
    "database": {
      "status": "healthy",
      "responseTime": 5
    },
    "redis": {
      "status": "healthy",
      "responseTime": 2
    },
    "storage": {
      "status": "healthy",
      "responseTime": 10
    }
  }
}
```

### Readiness Check
```http
GET /health/ready
```

### Liveness Check
```http
GET /health/live
```

## Error Handling

### Validation Errors
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    },
    {
      "field": "password",
      "message": "Password must be at least 8 characters long"
    }
  ]
}
```

### Authentication Errors
```json
{
  "success": false,
  "message": "Authentication required"
}
```

### Authorization Errors
```json
{
  "success": false,
  "message": "Insufficient permissions"
}
```

### Rate Limiting
```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again later",
  "retryAfter": 900
}
```

## Rate Limiting

- **General API**: 100 requests per 15 minutes
- **Authentication**: 5 requests per 15 minutes
- **File Upload**: 10 requests per hour
- **AI Analysis**: 5 requests per hour

## Pagination

All list endpoints support pagination:

- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 100)
- `sort`: Sort field (default: createdAt)
- `order`: Sort order (asc/desc, default: desc)

## Filtering

Many endpoints support filtering:

- `status`: Filter by status
- `type`: Filter by type
- `category`: Filter by category
- `startDate`: Filter by start date
- `endDate`: Filter by end date
- `search`: Search query

## Sorting

List endpoints support sorting:

- `createdAt`: Sort by creation date
- `updatedAt`: Sort by update date
- `scheduledAt`: Sort by scheduled date
- `name`: Sort by name

---

**API Reference** - BoniCare Backend v1.0.0
