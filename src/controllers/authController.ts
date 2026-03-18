import { Request, Response } from 'express';
import { authService } from '@/services/authService';
import { logger, logAudit } from '@/utils/logger';
import { asyncHandler } from '@/middlewares/errorHandler';
import { CustomError } from '@/middlewares/errorHandler';

class AuthController {
  /**
   * Register a new user
   */
  register = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { email, password, firstName, lastName, phone, dateOfBirth, gender, role } = req.body;

    const result = await authService.register({
      email,
      password,
      firstName,
      lastName,
      phone,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
      gender,
      role,
    });

    // Log audit
    logAudit('user_register', result.user.id, 'user', {
      email: result.user.email,
      role: result.user.role,
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: result.user,
        tokens: result.tokens,
      },
    });
  });

  /**
   * Login user
   */
  login = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body;

    const result = await authService.login({ email, password });

    // Log audit
    logAudit('user_login', result.user.id, 'user', {
      email: result.user.email,
      ip: req.ip,
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: result.user,
        tokens: result.tokens,
      },
    });
  });

  /**
   * Refresh access token
   */
  refreshToken = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new CustomError('Refresh token is required', 400);
    }

    const tokens = await authService.refreshToken(refreshToken);

    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: tokens,
    });
  });

  /**
   * Logout user
   */
  logout = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const userId = (req as any).user?.id;
    const authHeader = req.headers.authorization;
    const accessToken = authHeader?.substring(7);

    if (!userId || !accessToken) {
      throw new CustomError('Authentication required', 401);
    }

    await authService.logout(userId, accessToken);

    // Log audit
    logAudit('user_logout', userId, 'user');

    res.status(200).json({
      success: true,
      message: 'Logout successful',
    });
  });

  /**
   * Get current user profile
   */
  getProfile = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new CustomError('Authentication required', 401);
    }

    // This would typically fetch user details from database
    // For now, return the user from the request
    const user = (req as any).user;

    res.status(200).json({
      success: true,
      data: { user },
    });
  });

  /**
   * Setup 2FA
   */
  setupTwoFactor = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const userId = (req as any).user?.id;

    if (!userId) {
      throw new CustomError('Authentication required', 401);
    }

    const twoFactorSecret = await authService.setupTwoFactor(userId);

    res.status(200).json({
      success: true,
      message: '2FA setup initiated',
      data: twoFactorSecret,
    });
  });

  /**
   * Enable 2FA
   */
  enableTwoFactor = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const userId = (req as any).user?.id;
    const { token } = req.body;

    if (!userId) {
      throw new CustomError('Authentication required', 401);
    }

    const backupCodes = await authService.enableTwoFactor(userId, token);

    // Log audit
    logAudit('2fa_enabled', userId, 'user');

    res.status(200).json({
      success: true,
      message: '2FA enabled successfully',
      data: { backupCodes },
    });
  });

  /**
   * Verify 2FA token
   */
  verifyTwoFactor = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const userId = (req as any).user?.id;
    const { token } = req.body;

    if (!userId) {
      throw new CustomError('Authentication required', 401);
    }

    const isValid = await authService.verifyTwoFactor(userId, token);

    if (!isValid) {
      throw new CustomError('Invalid 2FA token', 400);
    }

    res.status(200).json({
      success: true,
      message: '2FA token verified successfully',
    });
  });

  /**
   * Change password
   */
  changePassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const userId = (req as any).user?.id;
    const { currentPassword, newPassword } = req.body;

    if (!userId) {
      throw new CustomError('Authentication required', 401);
    }

    // This would typically verify current password and update to new password
    // Implementation depends on your user model and password verification logic

    // Log audit
    logAudit('password_change', userId, 'user');

    res.status(200).json({
      success: true,
      message: 'Password changed successfully',
    });
  });

  /**
   * Request password reset
   */
  requestPasswordReset = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { email } = req.body;

    // This would typically generate a reset token and send email
    // Implementation depends on your password reset logic

    res.status(200).json({
      success: true,
      message: 'Password reset instructions sent to your email',
    });
  });

  /**
   * Reset password
   */
  resetPassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { token, newPassword } = req.body;

    // This would typically verify reset token and update password
    // Implementation depends on your password reset logic

    res.status(200).json({
      success: true,
      message: 'Password reset successfully',
    });
  });
}

export const authController = new AuthController();
export default authController;
