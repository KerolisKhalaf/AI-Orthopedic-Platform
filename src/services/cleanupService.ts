import fs from 'fs/promises';
import path from 'path';
import { AuditLog } from '@/models/AuditLog';
import { logger } from '@/utils/logger';

class CleanupService {
  async cleanupExpiredTokens(): Promise<void> {
    logger.info('cleanupExpiredTokens: no token store configured; skipped');
  }

  async cleanupOldLogs(retentionDays: number): Promise<void> {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - retentionDays);
    const res = await AuditLog.deleteMany({ timestamp: { $lt: cutoff } });
    logger.info('cleanupOldLogs: removed audit entries', { count: res.deletedCount, retentionDays });
  }

  async cleanupTempFiles(): Promise<void> {
    const tempDir = path.join(process.cwd(), 'uploads', 'temp');
    try {
      await fs.rm(tempDir, { recursive: true, force: true });
      await fs.mkdir(tempDir, { recursive: true });
      logger.info('cleanupTempFiles: cleared temp directory', { tempDir });
    } catch (err) {
      logger.warn('cleanupTempFiles: temp dir not present or not cleared', { err });
    }
  }

  async cleanupOldAuditLogs(retentionDays: number): Promise<void> {
    await this.cleanupOldLogs(retentionDays);
  }
}

export const cleanupService = new CleanupService();
