import dotenv from 'dotenv';
import { z } from 'zod';

// Load environment variables
dotenv.config();

// Environment validation schema
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(Number).default('3000'),
  API_VERSION: z.string().default('v1'),

  // Database
  MONGODB_URI: z.string().min(1),
  MONGODB_TEST_URI: z.string().optional(),

  // Redis
  REDIS_URL: z.string().min(1),
  REDIS_PASSWORD: z.string().optional(),

  // JWT
  JWT_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

  // 2FA
  TOTP_ISSUER: z.string().default('BoniCare'),
  TOTP_ALGORITHM: z.string().default('sha1'),
  TOTP_DIGITS: z.string().transform(Number).default('6'),
  TOTP_PERIOD: z.string().transform(Number).default('30'),

  // Email
  SMTP_HOST: z.string().min(1),
  SMTP_PORT: z.string().transform(Number).default('587'),
  SMTP_SECURE: z.string().transform(val => val === 'true'),
  SMTP_USER: z.string().email(),
  SMTP_PASS: z.string().min(1),
  FROM_EMAIL: z.string().email(),
  FROM_NAME: z.string().min(1),

  // File Storage
  STORAGE_TYPE: z.enum(['s3', 'minio']).default('s3'),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  AWS_REGION: z.string().default('us-east-1'),
  AWS_BUCKET: z.string().min(1),
  S3_ENDPOINT: z.string().url().optional(),

  // MinIO
  MINIO_ENDPOINT: z.string().optional(),
  MINIO_PORT: z.string().transform(Number).optional(),
  MINIO_ACCESS_KEY: z.string().optional(),
  MINIO_SECRET_KEY: z.string().optional(),
  MINIO_BUCKET: z.string().optional(),
  MINIO_USE_SSL: z.string().transform(val => val === 'true').optional(),

  // Encryption
  ENCRYPTION_KEY: z.string().min(32),
  ENCRYPTION_ALGORITHM: z.string().default('aes-256-gcm'),

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: z.string().transform(Number).default('900000'),
  RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).default('100'),
  RATE_LIMIT_SKIP_SUCCESSFUL_REQUESTS: z.string().transform(val => val === 'true').default('true'),

  // Security
  BCRYPT_ROUNDS: z.string().transform(Number).default('12'),
  SESSION_SECRET: z.string().min(32),
  CORS_ORIGIN: z.string().transform(origins => origins.split(',')),

  // Monitoring
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  SENTRY_DSN: z.string().url().optional(),
  PROMETHEUS_PORT: z.string().transform(Number).default('9090'),

  // AI Service
  AI_SERVICE_URL: z.string().url().optional(),
  AI_SERVICE_API_KEY: z.string().optional(),
  AI_MODEL_VERSION: z.string().default('v1.0.0'),

  // WebRTC
  TURN_SERVER_URL: z.string().optional(),
  TURN_USERNAME: z.string().optional(),
  TURN_CREDENTIAL: z.string().optional(),

  // Background Jobs
  QUEUE_REDIS_URL: z.string().default(process.env.REDIS_URL || 'redis://localhost:6379'),
  QUEUE_CONCURRENCY: z.string().transform(Number).default('5'),
  QUEUE_ATTEMPTS: z.string().transform(Number).default('3'),
  QUEUE_BACKOFF_DELAY: z.string().transform(Number).default('5000'),

  // Backup
  BACKUP_SCHEDULE: z.string().default('0 2 * * *'),
  BACKUP_RETENTION_DAYS: z.string().transform(Number).default('30'),
  BACKUP_ENCRYPTION_KEY: z.string().min(32),
});

// Validate environment variables
const env = envSchema.parse(process.env);

export const config = {
  env: env.NODE_ENV,
  port: env.PORT,
  apiVersion: env.API_VERSION,

  database: {
    uri: env.NODE_ENV === 'test' ? env.MONGODB_TEST_URI || env.MONGODB_URI : env.MONGODB_URI,
    options: {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      bufferMaxEntries: 0,
      bufferCommands: false,
    },
  },

  redis: {
    url: env.REDIS_URL,
    password: env.REDIS_PASSWORD,
    retryDelayOnFailover: 100,
    maxRetriesPerRequest: 3,
    lazyConnect: true,
  },

  jwt: {
    secret: env.JWT_SECRET,
    refreshSecret: env.JWT_REFRESH_SECRET,
    expiresIn: env.JWT_EXPIRES_IN,
    refreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
  },

  totp: {
    issuer: env.TOTP_ISSUER,
    algorithm: env.TOTP_ALGORITHM,
    digits: env.TOTP_DIGITS,
    period: env.TOTP_PERIOD,
  },

  email: {
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
    from: {
      email: env.FROM_EMAIL,
      name: env.FROM_NAME,
    },
  },

  storage: {
    type: env.STORAGE_TYPE,
    s3: {
      accessKeyId: env.AWS_ACCESS_KEY_ID,
      secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
      region: env.AWS_REGION,
      bucket: env.AWS_BUCKET,
      endpoint: env.S3_ENDPOINT,
    },
    minio: {
      endpoint: env.MINIO_ENDPOINT,
      port: env.MINIO_PORT,
      accessKey: env.MINIO_ACCESS_KEY,
      secretKey: env.MINIO_SECRET_KEY,
      bucket: env.MINIO_BUCKET,
      useSSL: env.MINIO_USE_SSL,
    },
  },

  encryption: {
    key: env.ENCRYPTION_KEY,
    algorithm: env.ENCRYPTION_ALGORITHM,
  },

  rateLimit: {
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    maxRequests: env.RATE_LIMIT_MAX_REQUESTS,
    skipSuccessfulRequests: env.RATE_LIMIT_SKIP_SUCCESSFUL_REQUESTS,
  },

  security: {
    bcryptRounds: env.BCRYPT_ROUNDS,
    sessionSecret: env.SESSION_SECRET,
  },

  cors: {
    origins: env.CORS_ORIGIN,
  },

  monitoring: {
    logLevel: env.LOG_LEVEL,
    sentryDsn: env.SENTRY_DSN,
    prometheusPort: env.PROMETHEUS_PORT,
  },

  ai: {
    serviceUrl: env.AI_SERVICE_URL,
    apiKey: env.AI_SERVICE_API_KEY,
    modelVersion: env.AI_MODEL_VERSION,
  },

  webrtc: {
    turnServerUrl: env.TURN_SERVER_URL,
    username: env.TURN_USERNAME,
    credential: env.TURN_CREDENTIAL,
  },

  queue: {
    redisUrl: env.QUEUE_REDIS_URL,
    concurrency: env.QUEUE_CONCURRENCY,
    attempts: env.QUEUE_ATTEMPTS,
    backoffDelay: env.QUEUE_BACKOFF_DELAY,
  },

  backup: {
    schedule: env.BACKUP_SCHEDULE,
    retentionDays: env.BACKUP_RETENTION_DAYS,
    encryptionKey: env.BACKUP_ENCRYPTION_KEY,
  },
};

export default config;
