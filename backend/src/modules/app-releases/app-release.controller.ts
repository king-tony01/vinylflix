import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware.js';
import { AppReleaseService } from './app-release.service.js';
import { ValidationError } from '../../utils/errors.js';

export class AppReleaseController {
  /**
   * GET /api/v1/app/latest
   * Public — returns the latest release metadata (version, size, release notes)
   */
  static async getLatest(req: Request, res: Response, next: NextFunction) {
    try {
      const platform = (req.query.platform as string) || 'android';
      const release = await AppReleaseService.getLatest(platform);
      res.json({
        success: true,
        data: {
          id: release.id,
          version: release.version,
          buildNumber: release.buildNumber,
          platform: release.platform,
          fileSizeBytes: release.fileSizeBytes,
          releaseNotes: release.releaseNotes,
          downloadCount: release.downloadCount,
          downloadUrl: `/api/v1/app/download?platform=${release.platform}`,
          createdAt: release.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/app/download
   * Public — sends the APK/IPA binary file for download
   */
  static async download(req: Request, res: Response, next: NextFunction) {
    try {
      const platform = (req.query.platform as string) || 'android';
      const { release, filePath } = await AppReleaseService.downloadLatest(platform);

      const ext = platform === 'android' ? 'apk' : 'ipa';
      const downloadName = `vinylflix-v${release.version}.${ext}`;

      res.setHeader('Content-Disposition', `attachment; filename="${downloadName}"`);
      res.setHeader('Content-Type', 'application/vnd.android.package-archive');
      res.setHeader('Content-Length', release.fileSizeBytes.toString());
      res.sendFile(filePath);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/app/releases (Admin)
   * Upload a new APK release. Expects multipart/form-data with fields:
   *   - apk: File
   *   - version: string (e.g. "1.2.0")
   *   - buildNumber: string (e.g. "15")
   *   - platform?: string (default "android")
   *   - releaseNotes?: string
   */
  static async upload(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const file = (req as any).file;
      if (!file) throw new ValidationError('APK file is required (field name: "apk")');

      const { version, buildNumber, platform, releaseNotes } = req.body;
      if (!version || !buildNumber) {
        throw new ValidationError('version and buildNumber are required');
      }

      const release = await AppReleaseService.createRelease({
        version,
        buildNumber: parseInt(buildNumber, 10),
        platform: platform || 'android',
        fileName: file.filename,
        fileSizeBytes: file.size,
        releaseNotes,
        uploadedById: req.user?.userId,
      });

      res.status(201).json({
        success: true,
        data: release,
        message: `Release v${version}+${buildNumber} uploaded successfully`,
      });
    } catch (error) {
      next(error);
    }
  }

  /** GET /api/v1/app/releases (Admin) */
  static async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      const platform = req.query.platform as string | undefined;
      const data = await AppReleaseService.list({ platform, limit, offset });
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  /** DELETE /api/v1/app/releases/:id (Admin) */
  static async deleteRelease(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await AppReleaseService.deleteRelease(req.params.id as string);
      res.json({ success: true, message: 'Release deleted' });
    } catch (error) {
      next(error);
    }
  }
}
