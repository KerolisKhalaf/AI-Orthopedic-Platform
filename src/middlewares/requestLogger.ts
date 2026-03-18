import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { logger, logRequest, logResponse } from '@/utils/logger';

export interface RequestWithId extends Request {
  requestId?: string;
  startTime?: number;
}

export const requestLogger = (req: RequestWithId, res: Response, next: NextFunction): void => {
  // Generate unique request ID
  req.requestId = uuidv4();
  req.startTime = Date.now();

  // Log request
  logRequest(
    req.requestId,
    req.method,
    req.originalUrl,
    req.ip || req.connection.remoteAddress || 'unknown'
  );

  // Override res.json to log response
  const originalJson = res.json;
  res.json = function(body: any) {
    const responseTime = Date.now() - (req.startTime || 0);
    
    // Log response
    logResponse(req.requestId!, res.statusCode, responseTime);
    
    return originalJson.call(this, body);
  };

  next();
};
