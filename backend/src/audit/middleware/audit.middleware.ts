import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AuditService } from '../audit.service';

@Injectable()
export class AuditMiddleware implements NestMiddleware {
  constructor(private readonly auditService: AuditService) {}

  use(req: Request, res: Response, next: NextFunction) {
    // Capture the original send method
    const originalSend = res.send;

    // Get user info if authenticated
    const userId = (req as any).user?.userId || null;
    const sessionId = req.headers['x-session-id'] as string || null;

    // Log the request
    res.on('finish', () => {
      // Extract entity info from route params
      const entityType = this.extractEntityType(req.path);
      const entityId = req.params.id || null;

      // Determine action based on HTTP method
      const action = this.getActionFromMethod(req.method);

      // Only log significant actions
      if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
        this.auditService.logAuditEvent({
          userId,
          action,
          entityType,
          entityId,
          ipAddress: req.ip || req.socket.remoteAddress || null,
          userAgent: req.headers['user-agent'] || null,
          sessionId,
          newValues: {
            method: req.method,
            path: req.path,
            query: req.query,
            body: this.sanitizeBody(req.body),
          },
        });
      }
    });

    next();
  }

  private extractEntityType(path: string): string {
    // Extract entity type from path like /api/v1/users/123
    const parts = path.split('/').filter(Boolean);
    // Skip 'api', 'v1' prefixes
    const relevantParts = parts.slice(2);
    if (relevantParts.length > 0) {
      return relevantParts[0];
    }
    return 'unknown';
  }

  private getActionFromMethod(method: string): string {
    switch (method) {
      case 'POST':
        return 'create';
      case 'PUT':
      case 'PATCH':
        return 'update';
      case 'DELETE':
        return 'delete';
      default:
        return 'read';
    }
  }

  private sanitizeBody(body: any): any {
    if (!body) return null;
    
    // Remove sensitive fields
    const sanitized = { ...body };
    const sensitiveFields = ['password', 'password_hash', 'token', 'secret', 'apiKey'];
    
    for (const field of sensitiveFields) {
      if (sanitized[field]) {
        sanitized[field] = '[REDACTED]';
      }
    }
    
    return sanitized;
  }
}
