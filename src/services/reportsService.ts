import { logger } from '@/utils/logger';

class ReportsService {
  async generatePatientSummary(patientId: string, period: string): Promise<void> {
    logger.info('Report: patient summary (stub)', { patientId, period });
  }

  async generateDoctorAnalytics(doctorId: string, period: string): Promise<void> {
    logger.info('Report: doctor analytics (stub)', { doctorId, period });
  }

  async generateAIAnalysisReport(analysisId: string): Promise<void> {
    logger.info('Report: AI analysis (stub)', { analysisId });
  }
}

export const reportsService = new ReportsService();
