import { Router } from 'express';
import { authenticate, requirePatient, requireDoctor } from '@/middlewares/auth';
import { validatePagination } from '@/middlewares/validation';

const router = Router();

/**
 * @swagger
 * /api/v1/dashboard/patient:
 *   get:
 *     summary: Get patient dashboard data
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [week, month, quarter, year]
 *         description: Dashboard data period
 *     responses:
 *       200:
 *         description: Patient dashboard data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 upcomingAppointments:
 *                   type: array
 *                   items:
 *                     type: object
 *                 recentFiles:
 *                   type: array
 *                   items:
 *                     type: object
 *                 aiAnalyses:
 *                   type: array
 *                   items:
 *                     type: object
 *                 healthMetrics:
 *                   type: object
 *                 notifications:
 *                   type: array
 *                   items:
 *                     type: object
 *       401:
 *         description: Authentication required
 */
router.get('/patient', authenticate, requirePatient, (req, res) => {
  res.json({
    success: true,
    message: 'Patient dashboard endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/dashboard/doctor:
 *   get:
 *     summary: Get doctor dashboard data
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [week, month, quarter, year]
 *         description: Dashboard data period
 *     responses:
 *       200:
 *         description: Doctor dashboard data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 todayAppointments:
 *                   type: array
 *                   items:
 *                     type: object
 *                 upcomingAppointments:
 *                   type: array
 *                   items:
 *                     type: object
 *                 patientStats:
 *                   type: object
 *                 revenueStats:
 *                   type: object
 *                 aiAnalyses:
 *                   type: array
 *                   items:
 *                     type: object
 *                 notifications:
 *                   type: array
 *                   items:
 *                     type: object
 *       401:
 *         description: Authentication required
 */
router.get('/doctor', authenticate, requireDoctor, (req, res) => {
  res.json({
    success: true,
    message: 'Doctor dashboard endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/dashboard/analytics:
 *   get:
 *     summary: Get analytics data
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [appointments, patients, revenue, ai_usage]
 *         description: Analytics type
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [week, month, quarter, year]
 *         description: Analytics period
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for custom period
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for custom period
 *     responses:
 *       200:
 *         description: Analytics data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 type:
 *                   type: string
 *                 period:
 *                   type: string
 *                 data:
 *                   type: object
 *                 trends:
 *                   type: object
 *                 insights:
 *                   type: array
 *                   items:
 *                     type: string
 *       401:
 *         description: Authentication required
 */
router.get('/analytics', authenticate, (req, res) => {
  res.json({
    success: true,
    message: 'Analytics endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/dashboard/notifications:
 *   get:
 *     summary: Get user notifications
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Number of items per page
 *       - in: query
 *         name: unread
 *         schema:
 *           type: boolean
 *         description: Filter unread notifications only
 *     responses:
 *       200:
 *         description: Notifications retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 notifications:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       title:
 *                         type: string
 *                       message:
 *                         type: string
 *                       type:
 *                         type: string
 *                       isRead:
 *                         type: boolean
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                 unreadCount:
 *                   type: number
 *       401:
 *         description: Authentication required
 */
router.get('/notifications', authenticate, validatePagination, (req, res) => {
  res.json({
    success: true,
    message: 'Get notifications endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/dashboard/notifications/{id}/read:
 *   post:
 *     summary: Mark notification as read
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *         description: Notification ID
 *     responses:
 *       200:
 *         description: Notification marked as read
 *       404:
 *         description: Notification not found
 */
router.post('/notifications/:id/read', authenticate, (req, res) => {
  res.json({
    success: true,
    message: 'Mark notification as read endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/dashboard/notifications/read-all:
 *   post:
 *     summary: Mark all notifications as read
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All notifications marked as read
 */
router.post('/notifications/read-all', authenticate, (req, res) => {
  res.json({
    success: true,
    message: 'Mark all notifications as read endpoint - to be implemented',
  });
});

export { router as dashboardRoutes };
