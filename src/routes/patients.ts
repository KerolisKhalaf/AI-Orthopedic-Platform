import { Router } from 'express';
import { authenticate, requirePatient } from '@/middlewares/auth';
import { validatePagination, validateSearch } from '@/middlewares/validation';

const router = Router();

// Apply authentication to all routes
router.use(authenticate);
router.use(requirePatient);

/**
 * @swagger
 * /api/v1/patients/profile:
 *   get:
 *     summary: Get patient profile
 *     tags: [Patients]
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
    message: 'Patient profile endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/patients/profile:
 *   put:
 *     summary: Update patient profile
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               medicalHistory:
 *                 type: object
 *               emergencyContact:
 *                 type: object
 *               preferences:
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
    message: 'Update patient profile endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/patients/appointments:
 *   get:
 *     summary: Get patient appointments
 *     tags: [Patients]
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
 *           enum: [scheduled, confirmed, completed, cancelled]
 *         description: Filter by appointment status
 *     responses:
 *       200:
 *         description: Appointments retrieved successfully
 */
router.get('/appointments', validatePagination, (req, res) => {
  res.json({
    success: true,
    message: 'Get patient appointments endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/patients/files:
 *   get:
 *     summary: Get patient files
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [xray, mri, ct, ultrasound, lab, prescription, report, other]
 *         description: Filter by file category
 *     responses:
 *       200:
 *         description: Files retrieved successfully
 */
router.get('/files', (req, res) => {
  res.json({
    success: true,
    message: 'Get patient files endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/patients/medical-history:
 *   get:
 *     summary: Get medical history
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Medical history retrieved successfully
 */
router.get('/medical-history', (req, res) => {
  res.json({
    success: true,
    message: 'Get medical history endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/patients/medical-history:
 *   put:
 *     summary: Update medical history
 *     tags: [Patients]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               conditions:
 *                 type: array
 *                 items:
 *                   type: string
 *               medications:
 *                 type: array
 *                 items:
 *                   type: string
 *               allergies:
 *                 type: array
 *                 items:
 *                   type: string
 *               surgeries:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Medical history updated successfully
 */
router.put('/medical-history', (req, res) => {
  res.json({
    success: true,
    message: 'Update medical history endpoint - to be implemented',
  });
});

export { router as patientRoutes };
