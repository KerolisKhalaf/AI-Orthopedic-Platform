import { Router } from 'express';
import { authenticate, requirePatient, requireDoctor } from '../middlewares/auth';
import { validateAppointmentBooking, validatePagination, validateObjectId } from '../middlewares/validation';

const router = Router();

/**
 * @swagger
 * /api/v1/appointments:
 *   post:
 *     summary: Book an appointment
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - doctorId
 *               - type
 *               - scheduledAt
 *               - location
 *               - symptoms
 *             properties:
 *               doctorId:
 *                 type: string
 *                 format: objectId
 *               type:
 *                 type: string
 *                 enum: [consultation, follow-up, emergency, surgery]
 *               scheduledAt:
 *                 type: string
 *                 format: date-time
 *               duration:
 *                 type: number
 *                 minimum: 15
 *                 maximum: 240
 *               location:
 *                 type: object
 *                 properties:
 *                   type:
 *                     type: string
 *                     enum: [clinic, telemedicine, home]
 *                   address:
 *                     type: string
 *                   meetingLink:
 *                     type: string
 *               symptoms:
 *                 type: array
 *                 items:
 *                   type: string
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Appointment booked successfully
 *       400:
 *         description: Validation error
 *       409:
 *         description: Time slot not available
 */
router.post('/', authenticate, requirePatient, validateAppointmentBooking, (req, res) => {
  res.json({
    success: true,
    message: 'Book appointment endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/appointments:
 *   get:
 *     summary: Get appointments
 *     tags: [Appointments]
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
 *         name: type
 *         schema:
 *           type: string
 *           enum: [consultation, follow-up, emergency, surgery]
 *         description: Filter by appointment type
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by start date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by end date
 *     responses:
 *       200:
 *         description: Appointments retrieved successfully
 */
router.get('/', authenticate, validatePagination, (req, res) => {
  res.json({
    success: true,
    message: 'Get appointments endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/appointments/{id}:
 *   get:
 *     summary: Get appointment by ID
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *         description: Appointment ID
 *     responses:
 *       200:
 *         description: Appointment retrieved successfully
 *       404:
 *         description: Appointment not found
 */
router.get('/:id', authenticate, validateObjectId, (req, res) => {
  res.json({
    success: true,
    message: 'Get appointment by ID endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/appointments/{id}:
 *   put:
 *     summary: Update appointment
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *         description: Appointment ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               scheduledAt:
 *                 type: string
 *                 format: date-time
 *               duration:
 *                 type: number
 *               location:
 *                 type: object
 *               symptoms:
 *                 type: array
 *                 items:
 *                   type: string
 *               notes:
 *                 type: string
 *               diagnosis:
 *                 type: string
 *               prescription:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Appointment updated successfully
 *       404:
 *         description: Appointment not found
 */
router.put('/:id', authenticate, validateObjectId, (req, res) => {
  res.json({
    success: true,
    message: 'Update appointment endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/appointments/{id}/cancel:
 *   post:
 *     summary: Cancel appointment
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *         description: Appointment ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 description: Cancellation reason
 *     responses:
 *       200:
 *         description: Appointment cancelled successfully
 *       400:
 *         description: Cannot cancel appointment
 *       404:
 *         description: Appointment not found
 */
router.post('/:id/cancel', authenticate, validateObjectId, (req, res) => {
  res.json({
    success: true,
    message: 'Cancel appointment endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/appointments/{id}/confirm:
 *   post:
 *     summary: Confirm appointment
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *         description: Appointment ID
 *     responses:
 *       200:
 *         description: Appointment confirmed successfully
 *       404:
 *         description: Appointment not found
 */
router.post('/:id/confirm', authenticate, requireDoctor, validateObjectId, (req, res) => {
  res.json({
    success: true,
    message: 'Confirm appointment endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/appointments/{id}/complete:
 *   post:
 *     summary: Complete appointment
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *         description: Appointment ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               diagnosis:
 *                 type: string
 *               prescription:
 *                 type: array
 *                 items:
 *                   type: string
 *               followUpDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Appointment completed successfully
 *       404:
 *         description: Appointment not found
 */
router.post('/:id/complete', authenticate, requireDoctor, validateObjectId, (req, res) => {
  res.json({
    success: true,
    message: 'Complete appointment endpoint - to be implemented',
  });
});

/**
 * @swagger
 * /api/v1/appointments/availability:
 *   get:
 *     summary: Get doctor availability
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: doctorId
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *         description: Doctor ID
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
router.get('/availability', authenticate, (req, res) => {
  res.json({
    success: true,
    message: 'Get availability endpoint - to be implemented',
  });
});

export { router as appointmentRoutes };
