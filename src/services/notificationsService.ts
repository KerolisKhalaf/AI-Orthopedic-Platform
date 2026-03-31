import mongoose from 'mongoose';
import File from '@/models/File';
import Notification from '@/models/Notification';
import { logger } from '@/utils/logger';

export interface CreateNotificationInput {
  userId?: string;
  title: string;
  message: string;
  type: string;
  data?: Record<string, unknown>;
}

class NotificationsService {
  async createNotification(input: CreateNotificationInput): Promise<void> {
    let userId = input.userId;
    const fileId = input.data?.['fileId'];
    if (!userId && typeof fileId === 'string' && mongoose.Types.ObjectId.isValid(fileId)) {
      const file = await File.findById(fileId).select('uploadedBy').lean();
      if (file?.uploadedBy) {
        userId = String(file.uploadedBy);
      }
    }
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      logger.warn('Skipping notification: missing or invalid userId', {
        type: input.type,
        data: input.data,
      });
      return;
    }
    await Notification.create({
      userId,
      title: input.title,
      message: input.message,
      type: input.type,
      data: input.data,
      read: false,
    });
    logger.info('Notification created', { userId, type: input.type });
  }
}

export const notificationsService = new NotificationsService();
