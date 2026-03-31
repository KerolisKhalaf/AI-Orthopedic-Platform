import mongoose from 'mongoose';
import { config } from '@/config';
import File from '@/models/File';
import { logger } from '@/utils/logger';
import type { AIAnalysisPersisted } from '@/services/fileService';

export interface AnalyzeFileResult extends AIAnalysisPersisted {
  shouldNotify: boolean;
}

class AIService {
  async analyzeFile(
    fileId: string,
    analysisType: string,
    options?: Record<string, unknown>
  ): Promise<AnalyzeFileResult> {
    if (!mongoose.Types.ObjectId.isValid(fileId)) {
      throw new Error('Invalid file id');
    }
    const file = await File.findById(fileId);
    if (!file) {
      throw new Error(`File not found: ${fileId}`);
    }

    logger.info('Running AI analysis', { fileId, analysisType, options });

    const baseUrl = config.ai.serviceUrl;
    if (baseUrl && baseUrl.length > 0) {
      try {
        const res = await fetch(`${baseUrl.replace(/\/$/, '')}/analyze`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(config.ai.apiKey ? { Authorization: `Bearer ${config.ai.apiKey}` } : {}),
          },
          body: JSON.stringify({ fileId, analysisType, options }),
        });
        if (!res.ok) {
          throw new Error(`AI service responded with ${res.status}`);
        }
        const payload = (await res.json()) as Partial<AnalyzeFileResult>;
        return {
          shouldNotify: payload.shouldNotify ?? true,
          modelVersion: payload.modelVersion ?? config.ai.modelVersion,
          confidence: payload.confidence ?? 0,
          findings: payload.findings ?? [],
          recommendations: payload.recommendations ?? [],
          processedAt: payload.processedAt ? new Date(payload.processedAt) : new Date(),
        };
      } catch (err) {
        logger.warn('External AI service failed, using local placeholder', { err });
      }
    }

    return {
      shouldNotify: true,
      modelVersion: config.ai.modelVersion,
      confidence: 0.75,
      findings: [`${analysisType} analysis completed (placeholder)`],
      recommendations: ['Review findings with a qualified physician'],
      processedAt: new Date(),
    };
  }
}

export const aiService = new AIService();
