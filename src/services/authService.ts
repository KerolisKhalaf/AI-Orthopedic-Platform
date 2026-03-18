import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { User } from '@/models/User';
import { config } from '@/config';
import { logger } from '@/utils/logger';
import { getRedisClient } from '@/config/redis';
import { emailService } from './emailService';
import { CustomError } from '@/middlewares/errorHandler';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  dateOfBirth?: Date;
  gender?: 'male' | 'female' | 'other';
  role?: 'patient' | 'doctor';
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface TwoFactorSecret {
  secret: string;
  qrCodeUrl: string;
  backupCodes: string[];
}

class AuthService {
  /**
   * Register a new user
   */
  async register(data: RegisterData): Promise<{ user: any; tokens: AuthTokens }> {
    try {
      // Check if user already exists
      const existingUser = await User.findOne({ email: data.email.toLowerCase() });
      if (existingUser) {
        throw new CustomError('User already exists with this email', 409);
      }

      // Create new user
      const user = new User({
        ...data,
        email: data.email.toLowerCase(),
        role: data.role || 'patient',
      });

      await user.save();

      // Generate tokens
      const tokens = await this.generateTokens(user._id.toString());

      // Send welcome email
      await emailService.sendWelcomeEmail(user.email, user.getFullName());

      logger.info('User registered successfully', {
        userId: user._id,
        email: user.email,
        role: user.role,
      });

      return {
        user: user.toJSON(),
        tokens,
      };
    } catch (error) {
      logger.error('Registration failed:', error);
      throw error;
    }
  }

  /**
   * Login user
   */
  async login(credentials: LoginCredentials): Promise<{ user: any; tokens: AuthTokens }> {
    try {
      const { email, password } = credentials;

      // Find user with password
      const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
      if (!user) {
        throw new CustomError('Invalid credentials', 401);
      }

      // Check if user is active
      if (!user.isActive) {
        throw new CustomError('Account is deactivated', 401);
      }

      // Verify password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        throw new CustomError('Invalid credentials', 401);
      }

      // Update last login
      user.lastLoginAt = new Date();
      await user.save();

      // Generate tokens
      const tokens = await this.generateTokens(user._id.toString());

      logger.info('User logged in successfully', {
        userId: user._id,
        email: user.email,
      });

      return {
        user: user.toJSON(),
        tokens,
      };
    } catch (error) {
      logger.error('Login failed:', error);
      throw error;
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    try {
      // Verify refresh token
      const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret) as any;
      
      // Check if refresh token exists in Redis
      const redis = getRedisClient();
      const storedToken = await redis.get(`refresh:${decoded.userId}`);
      
      if (!storedToken || storedToken !== refreshToken) {
        throw new CustomError('Invalid refresh token', 401);
      }

      // Generate new tokens
      const tokens = await this.generateTokens(decoded.userId);

      logger.info('Token refreshed successfully', {
        userId: decoded.userId,
      });

      return tokens;
    } catch (error) {
      logger.error('Token refresh failed:', error);
      throw error;
    }
  }

  /**
   * Logout user
   */
  async logout(userId: string, accessToken: string): Promise<void> {
    try {
      const redis = getRedisClient();
      
      // Blacklist access token
      const decoded = jwt.decode(accessToken) as any;
      const expiresIn = decoded.exp - Math.floor(Date.now() / 1000);
      
      if (expiresIn > 0) {
        await redis.setex(`blacklist:${accessToken}`, expiresIn, 'true');
      }

      // Remove refresh token
      await redis.del(`refresh:${userId}`);

      logger.info('User logged out successfully', {
        userId,
      });
    } catch (error) {
      logger.error('Logout failed:', error);
      throw error;
    }
  }

  /**
   * Generate JWT tokens
   */
  private async generateTokens(userId: string): Promise<AuthTokens> {
    const accessToken = jwt.sign(
      { userId },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );

    const refreshToken = jwt.sign(
      { userId },
      config.jwt.refreshSecret,
      { expiresIn: config.jwt.refreshExpiresIn }
    );

    // Store refresh token in Redis
    const redis = getRedisClient();
    const refreshExpiresIn = this.parseExpiresIn(config.jwt.refreshExpiresIn);
    await redis.setex(`refresh:${userId}`, refreshExpiresIn, refreshToken);

    return {
      accessToken,
      refreshToken,
      expiresIn: this.parseExpiresIn(config.jwt.expiresIn),
    };
  }

  /**
   * Setup 2FA for user
   */
  async setupTwoFactor(userId: string): Promise<TwoFactorSecret> {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new CustomError('User not found', 404);
      }

      // Generate secret
      const secret = speakeasy.generateSecret({
        name: `${user.email} (${config.totp.issuer})`,
        issuer: config.totp.issuer,
        length: 32,
      });

      // Generate QR code
      const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url!);

      // Generate backup codes
      const backupCodes = this.generateBackupCodes();

      // Store secret and backup codes in Redis temporarily
      const redis = getRedisClient();
      await redis.setex(`2fa_setup:${userId}`, 600, JSON.stringify({
        secret: secret.base32,
        backupCodes,
      }));

      return {
        secret: secret.base32,
        qrCodeUrl,
        backupCodes,
      };
    } catch (error) {
      logger.error('2FA setup failed:', error);
      throw error;
    }
  }

  /**
   * Verify 2FA token
   */
  async verifyTwoFactor(userId: string, token: string): Promise<boolean> {
    try {
      const redis = getRedisClient();
      const setupData = await redis.get(`2fa_setup:${userId}`);
      
      if (!setupData) {
        throw new CustomError('2FA setup not found or expired', 400);
      }

      const { secret } = JSON.parse(setupData);
      
      const verified = speakeasy.totp.verify({
        secret,
        encoding: 'base32',
        token,
        window: 2,
      });

      return verified;
    } catch (error) {
      logger.error('2FA verification failed:', error);
      return false;
    }
  }

  /**
   * Enable 2FA for user
   */
  async enableTwoFactor(userId: string, token: string): Promise<string[]> {
    try {
      const verified = await this.verifyTwoFactor(userId, token);
      if (!verified) {
        throw new CustomError('Invalid 2FA token', 400);
      }

      const redis = getRedisClient();
      const setupData = await redis.get(`2fa_setup:${userId}`);
      const { secret, backupCodes } = JSON.parse(setupData!);

      // Store 2FA secret in user document
      await User.findByIdAndUpdate(userId, {
        $set: { 'twoFactor.secret': secret, 'twoFactor.backupCodes': backupCodes },
      });

      // Clean up temporary data
      await redis.del(`2fa_setup:${userId}`);

      logger.info('2FA enabled successfully', { userId });

      return backupCodes;
    } catch (error) {
      logger.error('2FA enable failed:', error);
      throw error;
    }
  }

  /**
   * Generate backup codes
   */
  private generateBackupCodes(): string[] {
    const codes: string[] = [];
    for (let i = 0; i < 10; i++) {
      codes.push(Math.random().toString(36).substr(2, 8).toUpperCase());
    }
    return codes;
  }

  /**
   * Parse expires in string to seconds
   */
  private parseExpiresIn(expiresIn: string): number {
    const match = expiresIn.match(/^(\d+)([smhd])$/);
    if (!match) return 900; // Default 15 minutes

    const value = parseInt(match[1]);
    const unit = match[2];

    switch (unit) {
      case 's': return value;
      case 'm': return value * 60;
      case 'h': return value * 60 * 60;
      case 'd': return value * 24 * 60 * 60;
      default: return 900;
    }
  }
}

export const authService = new AuthService();
export default authService;
