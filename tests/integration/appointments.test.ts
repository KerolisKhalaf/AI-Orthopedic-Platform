import request from 'supertest';
import { app } from '@/server';
import { User } from '@/models/User';
import { Doctor } from '@/models/Doctor';
import { Patient } from '@/models/Patient';
import { Appointment } from '@/models/Appointment';
import { connectDatabase, disconnectDatabase } from '@/config/database';
import { authService } from '@/services/authService';

describe('Appointments API Integration Tests', () => {
  let authToken: string;
  let patientId: string;
  let doctorId: string;

  beforeAll(async () => {
    await connectDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  beforeEach(async () => {
    // Clean up test data
    await User.deleteMany({});
    await Doctor.deleteMany({});
    await Patient.deleteMany({});
    await Appointment.deleteMany({});

    // Create test patient
    const patientData = {
      email: 'patient@example.com',
      password: 'Password123!',
      firstName: 'John',
      lastName: 'Doe',
      role: 'patient' as const,
    };

    const patientResult = await authService.register(patientData);
    patientId = patientResult.user.id;
    authToken = patientResult.tokens.accessToken;

    // Create test doctor
    const doctorData = {
      email: 'doctor@example.com',
      password: 'Password123!',
      firstName: 'Jane',
      lastName: 'Smith',
      role: 'doctor' as const,
    };

    
    const doctorResult = await authService.register(doctorData);
    const doctorUser = await User.findById(doctorResult.user.id);

    const doctor = new Doctor({
      userId: doctorUser!._id,
      licenseNumber: 'DOC123456',
      specialization: 'Orthopedic Surgery',
      qualifications: ['MD', 'PhD'],
      experience: 10,
      consultationFee: 200,
      bio: 'Experienced orthopedic surgeon',
      languages: ['English', 'Spanish'],
    });

    await doctor.save();
    doctorId = doctor._id.toString();
  });

  describe('POST /api/v1/appointments', () => {
    it('should book an appointment successfully', async () => {
      const appointmentData = {
        doctorId,
        type: 'consultation',
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
        duration: 30,
        location: {
          type: 'telemedicine',
          meetingLink: 'https://meet.example.com/room123',
        },
        symptoms: ['Back pain', 'Limited mobility'],
        notes: 'Patient experiencing chronic back pain',
      };

      const response = await request(app)
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${authToken}`)
        .send(appointmentData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('appointment');
      expect(response.body.data.appointment.doctorId).toBe(doctorId);
      expect(response.body.data.appointment.type).toBe('consultation');
    });

    it('should fail to book appointment with invalid doctor ID', async () => {
      const appointmentData = {
        doctorId: '507f1f77bcf86cd799439011', // Invalid ObjectId
        type: 'consultation',
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        location: {
          type: 'telemedicine',
        },
        symptoms: ['Back pain'],
      };

      await request(app)
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${authToken}`)
        .send(appointmentData)
        .expect(400);
    });

    it('should fail to book appointment without authentication', async () => {
      const appointmentData = {
        doctorId,
        type: 'consultation',
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        location: {
          type: 'telemedicine',
        },
        symptoms: ['Back pain'],
      };

      await request(app)
        .post('/api/v1/appointments')
        .send(appointmentData)
        .expect(401);
    });

    it('should fail to book appointment with missing required fields', async () => {
      const appointmentData = {
        doctorId,
        // Missing type, scheduledAt, location, symptoms
      };

      await request(app)
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${authToken}`)
        .send(appointmentData)
        .expect(400);
    });
  });

  describe('GET /api/v1/appointments', () => {
    beforeEach(async () => {
      // Create test appointments
      const appointments = [
        {
          patientId,
          doctorId,
          appointmentNumber: 'APT001',
          type: 'consultation',
          status: 'scheduled',
          scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          duration: 30,
          location: { type: 'telemedicine' },
          symptoms: ['Back pain'],
          cost: 200,
        },
        {
          patientId,
          doctorId,
          appointmentNumber: 'APT002',
          type: 'follow-up',
          status: 'completed',
          scheduledAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
          duration: 30,
          location: { type: 'clinic' },
          symptoms: ['Follow-up'],
          cost: 150,
        },
      ];

      await Appointment.insertMany(appointments);
    });

    it('should get appointments with pagination', async () => {
      const response = await request(app)
        .get('/api/v1/appointments?page=1&limit=10')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('appointments');
      expect(response.body.data).toHaveProperty('pagination');
      expect(Array.isArray(response.body.data.appointments)).toBe(true);
    });

    it('should filter appointments by status', async () => {
      const response = await request(app)
        .get('/api/v1/appointments?status=scheduled')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.appointments).toHaveLength(1);
      expect(response.body.data.appointments[0].status).toBe('scheduled');
    });

    it('should filter appointments by type', async () => {
      const response = await request(app)
        .get('/api/v1/appointments?type=consultation')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.appointments).toHaveLength(1);
      expect(response.body.data.appointments[0].type).toBe('consultation');
    });
  });

  describe('PUT /api/v1/appointments/:id', () => {
    let appointmentId: string;

    beforeEach(async () => {
      const appointment = new Appointment({
        patientId,
        doctorId,
        appointmentNumber: 'APT001',
        type: 'consultation',
        status: 'scheduled',
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        duration: 30,
        location: { type: 'telemedicine' },
        symptoms: ['Back pain'],
        cost: 200,
      });

      await appointment.save();
      appointmentId = appointment._id.toString();
    });

    it('should update appointment successfully', async () => {
      const updateData = {
        scheduledAt: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(), // Day after tomorrow
        symptoms: ['Back pain', 'Neck stiffness'],
        notes: 'Updated symptoms',
      };

      const response = await request(app)
        .put(`/api/v1/appointments/${appointmentId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.appointment.symptoms).toContain('Neck stiffness');
    });

    it('should fail to update non-existent appointment', async () => {
      const updateData = {
        symptoms: ['Back pain'],
      };

      await request(app)
        .put('/api/v1/appointments/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(404);
    });
  });

  describe('POST /api/v1/appointments/:id/cancel', () => {
    let appointmentId: string;

    beforeEach(async () => {
      const appointment = new Appointment({
        patientId,
        doctorId,
        appointmentNumber: 'APT001',
        type: 'consultation',
        status: 'scheduled',
        scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        duration: 30,
        location: { type: 'telemedicine' },
        symptoms: ['Back pain'],
        cost: 200,
      });

      await appointment.save();
      appointmentId = appointment._id.toString();
    });

    it('should cancel appointment successfully', async () => {
      const cancelData = {
        reason: 'Patient requested cancellation',
      };

      const response = await request(app)
        .post(`/api/v1/appointments/${appointmentId}/cancel`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(cancelData)
        .expect(200);

      expect(response.body.success).toBe(true);

      // Verify appointment status changed
      const updatedAppointment = await Appointment.findById(appointmentId);
      expect(updatedAppointment?.status).toBe('cancelled');
    });

    it('should fail to cancel non-existent appointment', async () => {
      const cancelData = {
        reason: 'Patient requested cancellation',
      };

      await request(app)
        .post('/api/v1/appointments/507f1f77bcf86cd799439011/cancel')
        .set('Authorization', `Bearer ${authToken}`)
        .send(cancelData)
        .expect(404);
    });
  });
});
