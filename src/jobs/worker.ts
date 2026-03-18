import { Worker, Queue } from 'bullmq';
import { config } from '@/config';
import { logger } from '@/utils/logger';
import { emailService } from '@/services/emailService';
import { aiService } from '@/services/aiService';
import { fileService } from '@/services/fileService';

// Queue names
export const QUEUE_NAMES = {
  EMAIL: 'email',
  AI_ANALYSIS: 'ai-analysis',
  FILE_PROCESSING: 'file-processing',
  NOTIFICATIONS: 'notifications',
  REPORTS: 'reports',
  CLEANUP: 'cleanup',
} as const;

// Create queues
const emailQueue = new Queue(QUEUE_NAMES.EMAIL, {
  connection: { host: config.queue.redisUrl },
});

const aiAnalysisQueue = new Queue(QUEUE_NAMES.AI_ANALYSIS, {
  connection: { host: config.queue.redisUrl },
});

const fileProcessingQueue = new Queue(QUEUE_NAMES.FILE_PROCESSING, {
  connection: { host: config.queue.redisUrl },
});

const notificationsQueue = new Queue(QUEUE_NAMES.NOTIFICATIONS, {
  connection: { host: config.queue.redisUrl },
});

const reportsQueue = new Queue(QUEUE_NAMES.REPORTS, {
  connection: { host: config.queue.redisUrl },
});

const cleanupQueue = new Queue(QUEUE_NAMES.CLEANUP, {
  connection: { host: config.queue.redisUrl },
});

// Email worker
const emailWorker = new Worker(
  QUEUE_NAMES.EMAIL,
  async (job) => {
    const { type, data } = job.data;
    
    logger.info('Processing email job', { jobId: job.id, type });

    switch (type) {
      case 'welcome':
        await emailService.sendWelcomeEmail(data.email, data.name);
        break;
      case 'verification':
        await emailService.sendEmailVerification(data.email, data.name, data.token);
        break;
      case 'password_reset':
        await emailService.sendPasswordReset(data.email, data.name, data.token);
        break;
      case 'appointment_confirmation':
        await emailService.sendAppointmentConfirmation(
          data.email,
          data.name,
          data.appointmentDetails
        );
        break;
      case 'appointment_reminder':
        await emailService.sendAppointmentReminder(
          data.email,
          data.name,
          data.appointmentDetails
        );
        break;
      case 'ai_analysis_results':
        await emailService.sendAIAnalysisResults(
          data.email,
          data.name,
          data.analysisDetails
        );
        break;
      default:
        throw new Error(`Unknown email type: ${type}`);
    }

    logger.info('Email job completed', { jobId: job.id, type });
  },
  {
    connection: { host: config.queue.redisUrl },
    concurrency: config.queue.concurrency,
  }
);

// AI Analysis worker
const aiAnalysisWorker = new Worker(
  QUEUE_NAMES.AI_ANALYSIS,
  async (job) => {
    const { fileId, analysisType, options } = job.data;
    
    logger.info('Processing AI analysis job', { jobId: job.id, fileId, analysisType });

    try {
      // Update file processing status
      await fileService.updateProcessingStatus(fileId, 'processing');

      // Perform AI analysis
      const results = await aiService.analyzeFile(fileId, analysisType, options);

      // Update file with analysis results
      await fileService.updateAnalysisResults(fileId, results);

      // Update file processing status
      await fileService.updateProcessingStatus(fileId, 'completed');

      // Send notification email if requested
      if (results.shouldNotify) {
        await notificationsQueue.add('ai_analysis_complete', {
          fileId,
          results,
        });
      }

      logger.info('AI analysis job completed', { jobId: job.id, fileId });
    } catch (error) {
      logger.error('AI analysis job failed', { jobId: job.id, fileId, error });
      
      // Update file processing status
      await fileService.updateProcessingStatus(fileId, 'failed', error.message);
      
      throw error;
    }
  },
  {
    connection: { host: config.queue.redisUrl },
    concurrency: 2, // Lower concurrency for AI jobs
  }
);

// File Processing worker
const fileProcessingWorker = new Worker(
  QUEUE_NAMES.FILE_PROCESSING,
  async (job) => {
    const { fileId, operation } = job.data;
    
    logger.info('Processing file job', { jobId: job.id, fileId, operation });

    switch (operation) {
      case 'anonymize':
        await fileService.anonymizeFile(fileId);
        break;
      case 'generate_thumbnail':
        await fileService.generateThumbnail(fileId);
        break;
      case 'extract_metadata':
        await fileService.extractMetadata(fileId);
        break;
      case 'virus_scan':
        await fileService.virusScan(fileId);
        break;
      default:
        throw new Error(`Unknown file operation: ${operation}`);
    }

    logger.info('File processing job completed', { jobId: job.id, fileId });
  },
  {
    connection: { host: config.queue.redisUrl },
    concurrency: config.queue.concurrency,
  }
);

// Notifications worker
const notificationsWorker = new Worker(
  QUEUE_NAMES.NOTIFICATIONS,
  async (job) => {
    const { type, data } = job.data;
    
    logger.info('Processing notification job', { jobId: job.id, type });

    switch (type) {
      case 'ai_analysis_complete':
        // Send in-app notification
        await notificationsService.createNotification({
          userId: data.userId,
          title: 'AI Analysis Complete',
          message: 'Your medical image analysis has been completed.',
          type: 'ai_analysis',
          data: { fileId: data.fileId },
        });
        break;
      case 'appointment_reminder':
        // Send appointment reminder
        await notificationsService.createNotification({
          userId: data.userId,
          title: 'Appointment Reminder',
          message: `You have an appointment with ${data.doctorName} at ${data.time}.`,
          type: 'appointment',
          data: { appointmentId: data.appointmentId },
        });
        break;
      default:
        throw new Error(`Unknown notification type: ${type}`);
    }

    logger.info('Notification job completed', { jobId: job.id, type });
  },
  {
    connection: { host: config.queue.redisUrl },
    concurrency: config.queue.concurrency,
  }
);

// Reports worker
const reportsWorker = new Worker(
  QUEUE_NAMES.REPORTS,
  async (job) => {
    const { type, data } = job.data;
    
    logger.info('Processing report job', { jobId: job.id, type });

    switch (type) {
      case 'patient_summary':
        await reportsService.generatePatientSummary(data.patientId, data.period);
        break;
      case 'doctor_analytics':
        await reportsService.generateDoctorAnalytics(data.doctorId, data.period);
        break;
      case 'ai_analysis_report':
        await reportsService.generateAIAnalysisReport(data.analysisId);
        break;
      default:
        throw new Error(`Unknown report type: ${type}`);
    }

    logger.info('Report job completed', { jobId: job.id, type });
  },
  {
    connection: { host: config.queue.redisUrl },
    concurrency: 1, // Lower concurrency for report generation
  }
);

// Cleanup worker
const cleanupWorker = new Worker(
  QUEUE_NAMES.CLEANUP,
  async (job) => {
    const { type, data } = job.data;
    
    logger.info('Processing cleanup job', { jobId: job.id, type });

    switch (type) {
      case 'expired_tokens':
        await cleanupService.cleanupExpiredTokens();
        break;
      case 'old_logs':
        await cleanupService.cleanupOldLogs(data.retentionDays);
        break;
      case 'temp_files':
        await cleanupService.cleanupTempFiles();
        break;
      case 'audit_logs':
        await cleanupService.cleanupOldAuditLogs(data.retentionDays);
        break;
      default:
        throw new Error(`Unknown cleanup type: ${type}`);
    }

    logger.info('Cleanup job completed', { jobId: job.id, type });
  },
  {
    connection: { host: config.queue.redisUrl },
    concurrency: 1,
  }
);

// Error handling for all workers
[emailWorker, aiAnalysisWorker, fileProcessingWorker, notificationsWorker, reportsWorker, cleanupWorker].forEach(worker => {
  worker.on('error', (error) => {
    logger.error('Worker error:', error);
  });

  worker.on('failed', (job, error) => {
    logger.error('Job failed:', { jobId: job?.id, error });
  });
});

// Graceful shutdown
const gracefulShutdown = async () => {
  logger.info('Shutting down workers...');
  
  await Promise.all([
    emailWorker.close(),
    aiAnalysisWorker.close(),
    fileProcessingWorker.close(),
    notificationsWorker.close(),
    reportsWorker.close(),
    cleanupWorker.close(),
  ]);
  
  logger.info('All workers shut down');
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

export {
  emailQueue,
  aiAnalysisQueue,
  fileProcessingQueue,
  notificationsQueue,
  reportsQueue,
  cleanupQueue,
};
