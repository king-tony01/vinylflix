import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware.js';
import { CrashReportService } from './crash-report.service.js';
import { ValidationError } from '../../utils/errors.js';

export class CrashReportController {
  /**
   * POST /api/v1/crash-reports
   * Public-facing (optionalAuthenticate) — accepts crashes from guests & logged-in users
   */
  static async submit(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { title, reason, location, action, stackTrace, severity, appVersion, buildNumber, platform, osVersion, deviceModel, metadata } = req.body;

      if (!title || !reason || !location || !action) {
        throw new ValidationError('title, reason, location, and action are required');
      }

      const report = await CrashReportService.submit({
        userId: req.user?.userId || undefined,
        title,
        reason,
        location,
        action,
        stackTrace,
        severity,
        appVersion,
        buildNumber,
        platform,
        osVersion,
        deviceModel,
        metadata,
      });

      res.status(201).json({
        success: true,
        data: { id: report.id },
        message: 'Crash report submitted',
      });
    } catch (error) {
      next(error);
    }
  }

  /** GET /api/v1/crash-reports (Admin) */
  static async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 30;
      const offset = parseInt(req.query.offset as string) || 0;
      const severity = req.query.severity as string | undefined;
      const platform = req.query.platform as string | undefined;
      const resolvedParam = req.query.resolved as string | undefined;
      const resolved = resolvedParam === 'true' ? true : resolvedParam === 'false' ? false : undefined;

      const data = await CrashReportService.list({ limit, offset, severity, platform, resolved });
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  /** GET /api/v1/crash-reports/stats (Admin) */
  static async stats(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await CrashReportService.stats();
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  /** GET /api/v1/crash-reports/:id (Admin) */
  static async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await CrashReportService.getById(req.params.id as string);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  /** PATCH /api/v1/crash-reports/:id/resolve (Admin) */
  static async resolve(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { resolved, note } = req.body;
      const data = await CrashReportService.resolve(req.params.id as string, resolved !== false, note);
      res.json({ success: true, data, message: resolved !== false ? 'Crash report resolved' : 'Crash report reopened' });
    } catch (error) {
      next(error);
    }
  }
}
