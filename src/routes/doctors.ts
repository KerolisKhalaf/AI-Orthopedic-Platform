import { Router } from 'express';
import { authenticate, requireDoctor } from '@/middlewares/auth';
import { validatePagination, validateSearch } from '@/middlewares/validation';

const router = Router();

// Apply authentication to all routes
router.use(authenticate);
router.use(requireDoctor);

/**
 * @swagger
 * /api/v1/doctors/profile:
 *   get:
 *     summary: Get doctor profile
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *       401:
 *         description: Authentication required
 */
router.get('/profile', (req, res) => {
  res.json({
    success: true,
    message: 'Doctor profile endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/doctors/profile:
 *   put:
 *     summary: Update doctor profile
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               licenseNumber:
 *                 type: string
 *               specialization:
 *                 type: string
 *               qualifications:
 *                 type: array
 *                 items:
 *                   type: string
 *               experience:
 *                 type: number
 *               consultationFee:
 *                 type: number
 *               bio:
 *                 type: string
 *               languages:
 *                 type: array
 *                 items:
 *                   type: string
 *               availability:
 *                 type: object
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: Validation error
 */
router.put('/profile', (req, res) => {
  res.json({
    success: true,
    message: 'Update doctor profile endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/doctors/appointments:
 *   get:
 *     summary: Get doctor appointments
 *     tags: [Doctors]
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
 *         name: status
 *         schema:
 *           type: string
 *           enum: [scheduled, confirmed, in-progress, completed, cancelled]
 *         description: Filter by appointment status
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by appointment date
 *     responses:
 *       200:
 *         description: Appointments retrieved successfully
 */
router.get('/appointments', validatePagination, (req, res) => {
  res.json({
    success: true,
    message: 'Get doctor appointments endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/doctors/patients:
 *   get:
 *     summary: Get doctor's patients
 *     tags: [Doctors]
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
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by patient name or ID
 *     responses:
 *       200:
 *         description: Patients retrieved successfully
 */
router.get('/patients', validatePagination, validateSearch, (req, res) => {
  res.json({
    success: true,
    message: 'Get doctor patients endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/doctors/availability:
 *   get:
 *     summary: Get doctor availability
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for availability check
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for availability check
 *     responses:
 *       200:
 *         description: Availability retrieved successfully
 */
router.get('/availability', (req, res) => {
  res.json({
    success: true,
    message: 'Get doctor availability endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/doctors/availability:
 *   put:
 *     summary: Update doctor availability
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               availability:
 *                 type: object
 *                 properties:
 *                   monday:
 *                     type: object
 *                   tuesday:
 *                     type: object
 *                   wednesday:
 *                     type: object
 *                   thursday:
 *                     type: object
 *                   friday:
 *                     type: object
 *                   saturday:
 *                     type: object
 *                   sunday:
 *                     type: object
 *     responses:
 *       200:
 *         description: Availability updated successfully
 */
router.put('/availability', (req, res) => {
  res.json({
    success: true,
    message: 'Update doctor availability endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/doctors/analytics:
 *   get:
 *     summary: Get doctor analytics
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [week, month, quarter, year]
 *         description: Analytics period
 *     responses:
 *       200:
 *         description: Analytics retrieved successfully
 */
router.get('/analytics', (req, res) => {
  res.json({
    success: true,
    message: 'Get doctor analytics endpoint - to be implemented',
  });
});

export { router as doctorRoutes };
