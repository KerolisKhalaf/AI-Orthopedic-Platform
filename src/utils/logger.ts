import winston from 'winston';
import { config } from '@/config';

// Define log format
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
    let log = `${timestamp} [${level.toUpperCase()}]: ${message}`;
    
    if (stack) {
      log += `\n${stack}`;
    }
    
    if (Object.keys(meta).length > 0) {
      log += `\n${JSON.stringify(meta, null, 2)}`;
    }
    
    return log;
  })
);

// Create logger instance
export const logger = winston.createLogger({
  level: config.monitoring.logLevel,
  format: logFormat,
  defaultMeta: { service: 'bonicare-backend' },
  transports: [
    // Console transport
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
    
    // File transports
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    
    new winston.transports.File({
      filename: 'logs/combined.log',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
  ],
  
  // Handle exceptions and rejections
  exceptionHandlers: [
    new winston.transports.File({ filename: 'logs/exceptions.log' }),
  ],
  
  rejectionHandlers: [
    new winston.transports.File({ filename: 'logs/rejections.log' }),
  ],
});

// Add request ID to logger
export const createRequestLogger = (requestId: string) => {
  return logger.child({ requestId });
};

// Structured logging helpers
export const logRequest = (requestId: string, method: string, url: string, ip: string) => {
  logger.info('HTTP Request', {
    requestId,
    method,
    url,
    ip,
    timestamp: new Date().toISOString(),
  });
};

export const logResponse = (requestId: string, statusCode: number, responseTime: number) => {
  logger.info('HTTP Response', {
    requestId,
    statusCode,
    responseTime,
    timestamp: new Date().toISOString(),
  });
};

export const logError = (requestId: string, error: Error, context?: Record<string, any>) => {
  logger.error('Application Error', {
    requestId,
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack,
    },
    context,
    timestamp: new Date().toISOString(),
  });
};

export const logSecurity = (event: string, details: Record<string, any>) => {
  logger.warn('Security Event', {
    event,
    details,
    timestamp: new Date().toISOString(),
  });
};

export const logAudit = (action: string, userId: string, resource: string, details?: Record<string, any>) => {
  logger.info('Audit Log', {
    action,
    userId,
    resource,
    details,
    timestamp: new Date().toISOString(),
  });
};

export const logPerformance = (operation: string, duration: number, metadata?: Record<string, any>) => {
  logger.info('Performance Metric', {
    operation,
    duration,
    metadata,
    timestamp: new Date().toISOString(),
  });
};

export default logger;
