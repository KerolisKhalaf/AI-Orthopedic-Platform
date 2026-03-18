# BoniCare Backend

A comprehensive, production-ready backend system for the BoniCare orthopedic patients platform. Built with Node.js, TypeScript, Express, MongoDB, and Redis, featuring AI-powered medical image analysis, telemedicine capabilities, and HIPAA-compliant security.

## 🏗️ Architecture

BoniCare Backend follows a layered architecture pattern with the following components:

- **API Gateway**: Express.js with middleware for authentication, rate limiting, and request validation
- **Authentication Service**: JWT-based auth with 2FA support and role-based access control
- **Database Layer**: MongoDB with Mongoose ODM for data persistence
- **Cache Layer**: Redis for session management and distributed caching
- **File Storage**: S3-compatible encrypted storage for medical files
- **Background Jobs**: BullMQ for asynchronous processing (AI analysis, email notifications)
- **AI Integration**: RESTful API for medical image analysis and reporting
- **Monitoring**: Prometheus metrics, Winston logging, and Sentry error tracking

## 🚀 Features

### Core Features
- **User Management**: Patient and doctor registration with email verification
- **Authentication**: JWT tokens with refresh mechanism and 2FA support
- **Appointment System**: Booking, scheduling, and management with conflict prevention
- **File Management**: Secure upload, processing, and AI analysis of medical images
- **Telemedicine**: WebRTC integration for video consultations
- **AI Analysis**: Automated medical image analysis with confidence scoring
- **Notifications**: Email and in-app notifications with templates
- **Audit Logging**: Comprehensive activity tracking for compliance

### Security Features
- **HIPAA Compliance**: End-to-end encryption and audit trails
- **Rate Limiting**: Protection against abuse and DDoS attacks
- **Input Validation**: Comprehensive sanitization and validation
- **RBAC**: Role-based access control with granular permissions
- **Data Anonymization**: Automatic PII removal from medical files
- **Secure Storage**: Encrypted file storage with access controls

### Performance Features
- **Caching**: Redis-based caching for improved response times
- **Background Processing**: Asynchronous job processing for heavy operations
- **Database Optimization**: Indexed queries and connection pooling
- **CDN Integration**: Fast file delivery through content delivery networks
- **Monitoring**: Real-time performance metrics and alerting

## 📋 Prerequisites

- Node.js 18+ 
- MongoDB 5.0+
- Redis 6.0+
- Docker & Docker Compose (for containerized deployment)
- AWS S3 or MinIO (for file storage)

## 🛠️ Installation

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/bonicare/backend.git
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

4. **Start required services**
   ```bash
   # Using Docker Compose
   docker-compose up -d mongodb redis minio
   ```

5. **Run database migrations**
   ```bash
   npm run migrate
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```

### Production Deployment

#### Using Docker Compose

1. **Configure environment**
   ```bash
   cp env.example .env.production
   # Edit .env.production with production values
   ```

2. **Deploy with Docker Compose**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

#### Using Kubernetes

1. **Create secrets**
   ```bash
   kubectl create secret generic bonicare-secrets --from-env-file=.env.production
   ```

2. **Deploy to Kubernetes**
   ```bash
   kubectl apply -f deployment/kubernetes/
   ```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `NODE_ENV` | Environment | `development` | No |
| `PORT` | Server port | `3000` | No |
| `MONGODB_URI` | MongoDB connection string | - | Yes |
| `REDIS_URL` | Redis connection string | - | Yes |
| `JWT_SECRET` | JWT signing secret | - | Yes |
| `JWT_REFRESH_SECRET` | JWT refresh secret | - | Yes |
| `SMTP_HOST` | Email server host | - | Yes |
| `SMTP_USER` | Email username | - | Yes |
| `SMTP_PASS` | Email password | - | Yes |
| `AWS_ACCESS_KEY_ID` | AWS access key | - | Yes |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key | - | Yes |
| `AWS_BUCKET` | S3 bucket name | - | Yes |
| `ENCRYPTION_KEY` | File encryption key | - | Yes |

### Database Configuration

The application uses MongoDB with the following collections:
- `users` - User accounts and authentication
- `doctors` - Doctor profiles and credentials
- `patients` - Patient profiles and medical history
- `appointments` - Appointment scheduling and management
- `files` - Medical file metadata and processing status
- `auditlogs` - Security and compliance audit trails

## 📚 API Documentation

### Authentication Endpoints

- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - User logout
- `GET /api/v1/auth/profile` - Get user profile

### Patient Endpoints

- `GET /api/v1/patients/profile` - Get patient profile
- `PUT /api/v1/patients/profile` - Update patient profile
- `GET /api/v1/patients/appointments` - Get patient appointments
- `GET /api/v1/patients/files` - Get patient files
- `GET /api/v1/patients/medical-history` - Get medical history

### Doctor Endpoints

- `GET /api/v1/doctors/profile` - Get doctor profile
- `PUT /api/v1/doctors/profile` - Update doctor profile
- `GET /api/v1/doctors/appointments` - Get doctor appointments
- `GET /api/v1/doctors/patients` - Get doctor's patients
- `GET /api/v1/doctors/availability` - Get doctor availability

### Appointment Endpoints

- `POST /api/v1/appointments` - Book appointment
- `GET /api/v1/appointments` - Get appointments
- `GET /api/v1/appointments/:id` - Get appointment by ID
- `PUT /api/v1/appointments/:id` - Update appointment
- `POST /api/v1/appointments/:id/cancel` - Cancel appointment

### File Management Endpoints

- `POST /api/v1/files/upload` - Upload file
- `GET /api/v1/files` - Get files
- `GET /api/v1/files/:id` - Get file by ID
- `GET /api/v1/files/:id/download` - Download file
- `POST /api/v1/files/:id/analyze` - Request AI analysis

### AI Analysis Endpoints

- `POST /api/v1/ai/analyze` - Request AI analysis
- `GET /api/v1/ai/analyses` - Get AI analyses
- `GET /api/v1/ai/analyses/:id` - Get analysis by ID
- `GET /api/v1/ai/analyses/:id/results` - Get analysis results

Interactive API documentation is available at `/api-docs` when running the server.

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run specific test suite
npm run test -- --grep "AuthService"

# Run integration tests
npm run test:e2e
```

### Test Structure

- `tests/unit/` - Unit tests for individual functions and classes
- `tests/integration/` - Integration tests for API endpoints
- `tests/e2e/` - End-to-end tests for complete user workflows

## 📊 Monitoring

### Health Checks

- `GET /health` - Basic health check
- `GET /health/ready` - Readiness probe
- `GET /health/live` - Liveness probe

### Metrics

The application exposes Prometheus metrics at `/metrics`:
- HTTP request duration and count
- Database connection pool status
- Cache hit/miss ratios
- Background job processing times
- AI analysis success rates

### Logging

Structured logging with Winston:
- Request/response logging with correlation IDs
- Error tracking with Sentry integration
- Security event logging for audit compliance
- Performance metrics logging

## 🔒 Security

### Authentication & Authorization

- JWT tokens with short expiration times
- Refresh token rotation for enhanced security
- Two-factor authentication (2FA) support
- Role-based access control (RBAC)
- API rate limiting and request throttling

### Data Protection

- End-to-end encryption for sensitive data
- Secure file storage with access controls
- Input validation and sanitization
- SQL injection and XSS protection
- CORS configuration for cross-origin requests

### Compliance

- HIPAA-compliant data handling
- Comprehensive audit logging
- Data retention policies
- Secure data disposal procedures
- Privacy impact assessments

## 🚀 Deployment

### Docker Deployment

```bash
# Build image
docker build -t bonicare-backend .

# Run container
docker run -p 3000:3000 --env-file .env bonicare-backend
```

### Kubernetes Deployment

```bash
# Apply configurations
kubectl apply -f deployment/kubernetes/

# Check deployment status
kubectl get pods -l app=bonicare-api
```

### Environment-Specific Configurations

- **Development**: Hot reloading, debug logging, local services
- **Staging**: Production-like setup with test data
- **Production**: Optimized performance, security hardening, monitoring

## 📈 Performance

### Optimization Strategies

- Database query optimization with proper indexing
- Redis caching for frequently accessed data
- Background job processing for heavy operations
- CDN integration for static file delivery
- Connection pooling for database connections

### Scaling Considerations

- Horizontal scaling with load balancers
- Database sharding for large datasets
- Microservices architecture for service isolation
- Container orchestration with Kubernetes
- Auto-scaling based on metrics

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Write comprehensive tests for new features
- Update documentation for API changes
- Follow the existing code style and conventions
- Ensure all tests pass before submitting PRs

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Contact the development team
- Check the documentation wiki
- Join our community Discord

## 🔄 Changelog

See [CHANGELOG.md](CHANGELOG.md) for a detailed list of changes and updates.

---

**BoniCare Backend** - Empowering orthopedic healthcare through technology.
