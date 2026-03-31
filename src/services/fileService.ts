import mongoose from 'mongoose';
import fs from 'fs/promises';
import path from 'path';
import sharp from 'sharp';
import File from '@/models/File';
import type { IFile } from '@/models/File';
import { logger } from '@/utils/logger';

export type ProcessingStatus = IFile['processingStatus'];

export interface AIAnalysisPersisted {
  modelVersion: string;
  confidence: number;
  findings: string[];
  recommendations: string[];
  processedAt: Date;
}

class FileService {
  async updateProcessingStatus(
    fileId: string,
    status: ProcessingStatus,
    processingError?: string
  ): Promise<void> {
    if (!mongoose.Types.ObjectId.isValid(fileId)) {
      throw new Error('Invalid file id');
    }
    const update: Record<string, unknown> = { processingStatus: status };
    if (processingError !== undefined) {
      update['processingError'] = processingError;
    }
    if (status === 'completed') {
      update['isProcessed'] = true;
    }
    const doc = await File.findByIdAndUpdate(fileId, { $set: update });
    if (!doc) {
      throw new Error(`File not found: ${fileId}`);
    }
  }

  async updateAnalysisResults(
    fileId: string,
    results: AIAnalysisPersisted & { shouldNotify?: boolean }
  ): Promise<void> {
    if (!mongoose.Types.ObjectId.isValid(fileId)) {
      throw new Error('Invalid file id');
    }
    const { shouldNotify: _ignored, ...aiAnalysis } = results;
    await File.findByIdAndUpdate(fileId, {
      $set: {
        aiAnalysis,
        isProcessed: true,
        processingStatus: 'completed',
      },
    });
  }

  async getUploadedById(fileId: string): Promise<string | undefined> {
    if (!mongoose.Types.ObjectId.isValid(fileId)) {
      return undefined;
    }
    const doc = await File.findById(fileId).select('uploadedBy').lean();
    if (!doc?.uploadedBy) {
      return undefined;
    }
    return String(doc.uploadedBy);
  }

  async anonymizeFile(fileId: string): Promise<void> {
    await File.findByIdAndUpdate(fileId, { $set: { isAnonymized: true } });
    logger.info('File marked anonymized', { fileId });
  }

  async generateThumbnail(fileId: string): Promise<void> {
    const doc = await File.findById(fileId);
    if (!doc) {
      throw new Error(`File not found: ${fileId}`);
    }
    if (!doc.mimeType.startsWith('image/')) {
      logger.info('Skipping thumbnail for non-image file', { fileId });
      return;
    }
    const thumbDir = path.join(path.dirname(doc.path), 'thumbs');
    await fs.mkdir(thumbDir, { recursive: true });
    const thumbPath = path.join(thumbDir, `thumb-${doc.filename}`);
    await sharp(doc.path).resize(320, 320, { fit: 'inside' }).toFile(thumbPath);
    logger.info('Thumbnail generated', { fileId, thumbPath });
  }

  async extractMetadata(fileId: string): Promise<void> {
    const doc = await File.findById(fileId);
    if (!doc) {
      throw new Error(`File not found: ${fileId}`);
    }
    logger.info('Metadata extraction recorded', {
      fileId,
      size: doc.size,
      mimeType: doc.mimeType,
    });
  }

  async virusScan(fileId: string): Promise<void> {
    const doc = await File.findById(fileId);
    if (!doc) {
      throw new Error(`File not found: ${fileId}`);
    }
    logger.info('Virus scan placeholder completed', { fileId });
  }
}

export const fileService = new FileService();
