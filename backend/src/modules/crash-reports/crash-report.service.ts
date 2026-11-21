import { prisma } from '../../prisma/client.js';
import { logger } from '../../utils/logger.js';
import { NotFoundError } from '../../utils/errors.js';

export class CrashReportService {
  /**
   * Submit a crash report from a mobile/web client.
   * userId is optional — guests / unauthenticated crashes are allowed.
   */
  static async submit(data: {
    userId?: string;
    appVersion?: string;
    buildNumber?: string;
    platform?: string;
    osVersion?: string;
    deviceModel?: string;
    title: string;
    reason: string;
    location: string;
    action: string;
    stackTrace?: string;
    severity?: string;
    metadata?: Record<string, any>;
  }) {
    const report = await prisma.crashReport.create({
      data: {
        userId: data.userId || null,
        appVersion: data.appVersion || '1.0.0',
        buildNumber: data.buildNumber || '1',
        platform: data.platform || 'android',
        osVersion: data.osVersion || null,
        deviceModel: data.deviceModel || null,
        title: data.title,
        reason: data.reason,
        location: data.location,
        action: data.action,
        stackTrace: data.stackTrace || null,
        severity: data.severity || 'ERROR',
        metadataJson: data.metadata ? JSON.stringify(data.metadata) : null,
      },
    });

    logger.error(`[CrashReport] ${report.severity} — "${report.title}" at ${report.location}`, {
      id: report.id,
      platform: report.platform,
      reason: report.reason,
      action: report.action,
      userId: report.userId,
    });

    return report;
  }

  /** Admin: List crash reports with filters */
  static async list(params: {
    limit?: number;
    offset?: number;
    severity?: string;
    platform?: string;
    resolved?: boolean;
  }) {
    const where: any = {};
    if (params.severity) where.severity = params.severity;
    if (params.platform) where.platform = params.platform;
    if (params.resolved !== undefined) where.resolved = params.resolved;

    const [reports, total] = await Promise.all([
      prisma.crashReport.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: params.limit || 30,
        skip: params.offset || 0,
      }),
      prisma.crashReport.count({ where }),
    ]);

    return { reports, total };
  }

  /** Admin: Get single crash report detail */
  static async getById(id: string) {
    const report = await prisma.crashReport.findUnique({ where: { id } });
    if (!report) throw new NotFoundError('Crash report not found');
    return report;
  }

  /** Admin: Resolve / unresolve a crash report */
  static async resolve(id: string, resolved: boolean, note?: string) {
    const report = await prisma.crashReport.findUnique({ where: { id } });
    if (!report) throw new NotFoundError('Crash report not found');

    return prisma.crashReport.update({
      where: { id },
      data: {
        resolved,
        resolvedNote: note || null,
      },
    });
  }

  /** Admin: Get summary stats */
  static async stats() {
    const [total, unresolved, fatal, today] = await Promise.all([
      prisma.crashReport.count(),
      prisma.crashReport.count({ where: { resolved: false } }),
      prisma.crashReport.count({ where: { severity: 'FATAL' } }),
      prisma.crashReport.count({
        where: {
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
    ]);

    return { total, unresolved, fatal, today };
  }
}
