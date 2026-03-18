import nodemailer from 'nodemailer';
import { config } from '@/config';
import { logger } from '@/utils/logger';

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransporter({
      host: config.email.host,
      port: config.email.port,
      secure: config.email.secure,
      auth: config.email.auth,
    });
  }

  /**
   * Send welcome email
   */
  async sendWelcomeEmail(email: string, name: string): Promise<void> {
    try {
      const mailOptions = {
        from: `${config.email.from.name} <${config.email.from.email}>`,
        to: email,
        subject: 'Welcome to BoniCare - Your Orthopedic Health Partner',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2c5aa0;">Welcome to BoniCare, ${name}!</h2>
            <p>Thank you for joining our orthopedic health platform. We're excited to help you on your journey to better health.</p>
            
            <h3 style="color: #2c5aa0;">What you can do now:</h3>
            <ul>
              <li>Complete your profile with medical history</li>
              <li>Browse our network of orthopedic specialists</li>
              <li>Book appointments with verified doctors</li>
              <li>Upload and analyze medical images with AI</li>
              <li>Access telemedicine consultations</li>
            </ul>
            
            <p>If you have any questions, please don't hesitate to contact our support team.</p>
            
            <p>Best regards,<br>The BoniCare Team</p>
          </div>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      logger.info('Welcome email sent successfully', { email });
    } catch (error) {
      logger.error('Failed to send welcome email:', error);
      throw error;
    }
  }

  /**
   * Send email verification
   */
  async sendEmailVerification(email: string, name: string, verificationToken: string): Promise<void> {
    try {
      const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;
      
      const mailOptions = {
        from: `${config.email.from.name} <${config.email.from.email}>`,
        to: email,
        subject: 'Verify Your Email Address - BoniCare',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2c5aa0;">Verify Your Email Address</h2>
            <p>Hello ${name},</p>
            <p>Please click the button below to verify your email address:</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${verificationUrl}" 
                 style="background-color: #2c5aa0; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Verify Email Address
              </a>
            </div>
            
            <p>If the button doesn't work, copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #666;">${verificationUrl}</p>
            
            <p>This link will expire in 24 hours.</p>
            
            <p>Best regards,<br>The BoniCare Team</p>
          </div>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      logger.info('Email verification sent successfully', { email });
    } catch (error) {
      logger.error('Failed to send email verification:', error);
      throw error;
    }
  }

  /**
   * Send password reset email
   */
  async sendPasswordReset(email: string, name: string, resetToken: string): Promise<void> {
    try {
      const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
      
      const mailOptions = {
        from: `${config.email.from.name} <${config.email.from.email}>`,
        to: email,
        subject: 'Reset Your Password - BoniCare',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2c5aa0;">Reset Your Password</h2>
            <p>Hello ${name},</p>
            <p>We received a request to reset your password for your BoniCare account.</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" 
                 style="background-color: #2c5aa0; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Reset Password
              </a>
            </div>
            
            <p>If the button doesn't work, copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #666;">${resetUrl}</p>
            
            <p>This link will expire in 1 hour.</p>
            <p>If you didn't request this password reset, please ignore this email.</p>
            
            <p>Best regards,<br>The BoniCare Team</p>
          </div>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      logger.info('Password reset email sent successfully', { email });
    } catch (error) {
      logger.error('Failed to send password reset email:', error);
      throw error;
    }
  }

  /**
   * Send appointment confirmation
   */
  async sendAppointmentConfirmation(
    email: string, 
    name: string, 
    appointmentDetails: {
      appointmentNumber: string;
      doctorName: string;
      scheduledAt: Date;
      type: string;
      location: string;
    }
  ): Promise<void> {
    try {
      const mailOptions = {
        from: `${config.email.from.name} <${config.email.from.email}>`,
        to: email,
        subject: `Appointment Confirmed - ${appointmentDetails.appointmentNumber}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2c5aa0;">Appointment Confirmed</h2>
            <p>Hello ${name},</p>
            <p>Your appointment has been successfully booked. Here are the details:</p>
            
            <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
              <h3 style="color: #2c5aa0; margin-top: 0;">Appointment Details</h3>
              <p><strong>Appointment Number:</strong> ${appointmentDetails.appointmentNumber}</p>
              <p><strong>Doctor:</strong> ${appointmentDetails.doctorName}</p>
              <p><strong>Date & Time:</strong> ${appointmentDetails.scheduledAt.toLocaleString()}</p>
              <p><strong>Type:</strong> ${appointmentDetails.type}</p>
              <p><strong>Location:</strong> ${appointmentDetails.location}</p>
            </div>
            
            <p>Please arrive 15 minutes before your scheduled time.</p>
            <p>If you need to reschedule or cancel, please contact us at least 24 hours in advance.</p>
            
            <p>Best regards,<br>The BoniCare Team</p>
          </div>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      logger.info('Appointment confirmation sent successfully', { 
        email, 
        appointmentNumber: appointmentDetails.appointmentNumber 
      });
    } catch (error) {
      logger.error('Failed to send appointment confirmation:', error);
      throw error;
    }
  }

  /**
   * Send appointment reminder
   */
  async sendAppointmentReminder(
    email: string, 
    name: string, 
    appointmentDetails: {
      appointmentNumber: string;
      doctorName: string;
      scheduledAt: Date;
      location: string;
    }
  ): Promise<void> {
    try {
      const mailOptions = {
        from: `${config.email.from.name} <${config.email.from.email}>`,
        to: email,
        subject: `Appointment Reminder - ${appointmentDetails.appointmentNumber}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2c5aa0;">Appointment Reminder</h2>
            <p>Hello ${name},</p>
            <p>This is a reminder about your upcoming appointment:</p>
            
            <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
              <h3 style="color: #2c5aa0; margin-top: 0;">Appointment Details</h3>
              <p><strong>Appointment Number:</strong> ${appointmentDetails.appointmentNumber}</p>
              <p><strong>Doctor:</strong> ${appointmentDetails.doctorName}</p>
              <p><strong>Date & Time:</strong> ${appointmentDetails.scheduledAt.toLocaleString()}</p>
              <p><strong>Location:</strong> ${appointmentDetails.location}</p>
            </div>
            
            <p>Please arrive 15 minutes before your scheduled time.</p>
            
            <p>Best regards,<br>The BoniCare Team</p>
          </div>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      logger.info('Appointment reminder sent successfully', { 
        email, 
        appointmentNumber: appointmentDetails.appointmentNumber 
      });
    } catch (error) {
      logger.error('Failed to send appointment reminder:', error);
      throw error;
    }
  }

  /**
   * Send AI analysis results
   */
  async sendAIAnalysisResults(
    email: string, 
    name: string, 
    analysisDetails: {
      fileName: string;
      findings: string[];
      recommendations: string[];
      confidence: number;
    }
  ): Promise<void> {
    try {
      const mailOptions = {
        from: `${config.email.from.name} <${config.email.from.email}>`,
        to: email,
        subject: 'AI Analysis Results - BoniCare',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2c5aa0;">AI Analysis Results</h2>
            <p>Hello ${name},</p>
            <p>Your medical image analysis has been completed. Here are the results:</p>
            
            <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
              <h3 style="color: #2c5aa0; margin-top: 0;">Analysis Results</h3>
              <p><strong>File:</strong> ${analysisDetails.fileName}</p>
              <p><strong>Confidence Level:</strong> ${(analysisDetails.confidence * 100).toFixed(1)}%</p>
              
              <h4>Findings:</h4>
              <ul>
                ${analysisDetails.findings.map(finding => `<li>${finding}</li>`).join('')}
              </ul>
              
              <h4>Recommendations:</h4>
              <ul>
                ${analysisDetails.recommendations.map(rec => `<li>${rec}</li>`).join('')}
              </ul>
            </div>
            
            <p><strong>Important:</strong> These results are for informational purposes only and should not replace professional medical advice. Please consult with your doctor for proper diagnosis and treatment.</p>
            
            <p>Best regards,<br>The BoniCare Team</p>
          </div>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      logger.info('AI analysis results sent successfully', { email });
    } catch (error) {
      logger.error('Failed to send AI analysis results:', error);
      throw error;
    }
  }

  /**
   * Test email configuration
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      logger.info('Email service connection verified');
      return true;
    } catch (error) {
      logger.error('Email service connection failed:', error);
      return false;
    }
  }
}

export const emailService = new EmailService();
export default emailService;
