import { Router, Request, Response } from 'express';
import { connectDatabase, disconnectDatabase } from '@/config/database';
import { connectRedis, disconnectRedis } from '@/config/redis';
import { logger } from '@/utils/logger';

const router = Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check endpoint
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   enum: [healthy, unhealthy]
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 uptime:
 *                   type: number
 *                 version:
 *                   type: string
 *                 services:
 *                   type: object
 *                   properties:
 *                     database:
 *                       type: object
 *                       properties:
 *                         status:
 *                           type: string
 *                         responseTime:
 *                           type: number
 *                     redis:
 *                       type: object
 *                       properties:
 *                         status:
 *                           type: string
 *                         responseTime:
 *                           type: number
 *                     storage:
 *                       type: object
 *                       properties:
 *                         status:
 *                           type: string
 *                         responseTime:
 *                           type: number
 *       503:
 *         description: Service is unhealthy
 */
router.get('/', async (req: Request, res: Response): Promise<void> => {
  const startTime = Date.now();
  const healthCheck = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: process.env.npm_package_version || '1.0.0',
    services: {
      database: { status: 'unknown', responseTime: 0 },
      redis: { status: 'unknown', responseTime: 0 },
      storage: { status: 'unknown', responseTime: 0 },
    },
  };

  let overallStatus = 'healthy';

  try {
    // Check database connection
    const dbStartTime = Date.now();
    try {
      await connectDatabase();
      healthCheck.services.database = {
        status: 'healthy',
        responseTime: Date.now() - dbStartTime,
      };
    } catch (error) {
      healthCheck.services.database = {
        status: 'unhealthy',
        responseTime: Date.now() - dbStartTime,
      };
      overallStatus = 'unhealthy';
      logger.error('Database health check failed:', error);
    }

    // Check Redis connection
    const redisStartTime = Date.now();
    try {
      await connectRedis();
      healthCheck.services.redis = {
        status: 'healthy',
        responseTime: Date.now() - redisStartTime,
      };
    } catch (error) {
      healthCheck.services.redis = {
        status: 'unhealthy',
        responseTime: Date.now() - redisStartTime,
      };
      overallStatus = 'unhealthy';
      logger.error('Redis health check failed:', error);
    }

    // Check storage service
    const storageStartTime = Date.now();
    try {
      // This would check your storage service (S3, MinIO, etc.)
      // For now, we'll simulate a check
      healthCheck.services.storage = {
        status: 'healthy',
        responseTime: Date.now() - storageStartTime,
      };
    } catch (error) {
      healthCheck.services.storage = {
        status: 'unhealthy',
        responseTime: Date.now() - storageStartTime,
      };
      overallStatus = 'unhealthy';
      logger.error('Storage health check failed:', error);
    }

    healthCheck.status = overallStatus;

    const statusCode = overallStatus === 'healthy' ? 200 : 503;
    res.status(statusCode).json(healthCheck);

  } catch (error) {
    logger.error('Health check failed:', error);
    healthCheck.status = 'unhealthy';
    res.status(503).json(healthCheck);
  }
});

/**
 * @swagger
 * /health/ready:
 *   get:
 *     summary: Readiness check endpoint
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is ready
 *       503:
 *         description: Service is not ready
 */
router.get('/ready', async (req: Request, res: Response): Promise<void> => {
  try {
    // Check if all critical services are ready
    const checks = [
      // Database check
      (async () => {
        try {
          await connectDatabase();
          return true;
        } catch {
          return false;
        }
      })(),
      
      // Redis check
      (async () => {
        try {
          await connectRedis();
          return true;
        } catch {
          return false;
        }
      })(),
    ];

    const results = await Promise.all(checks);
    const isReady = results.every(result => result === true);

    if (isReady) {
      res.status(200).json({
        status: 'ready',
        timestamp: new Date().toISOString(),
      });
    } else {
      res.status(503).json({
        status: 'not ready',
        timestamp: new Date().toISOString(),
      });
    }
  } catch (error) {
    logger.error('Readiness check failed:', error);
    res.status(503).json({
      status: 'not ready',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * @swagger
 * /health/live:
 *   get:
 *     summary: Liveness check endpoint
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is alive
 */
router.get('/live', (req: Request, res: Response): void => {
  res.status(200).json({
    status: 'alive',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
  });
});

export { router as healthRoutes };
