import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { prisma } from '../../prisma/client.js';
import { logger } from '../../utils/logger.js';
import { NotFoundError, ValidationError } from '../../utils/errors.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// APK files are stored in `backend/releases/` directory
const RELEASES_DIR = path.resolve(__dirname, '../../../releases');

export class AppReleaseService {
  /** Ensure the releases directory exists */
  static ensureReleasesDir() {
    if (!fs.existsSync(RELEASES_DIR)) {
      fs.mkdirSync(RELEASES_DIR, { recursive: true });
    }
  }

  static getReleasesDir() {
    return RELEASES_DIR;
  }

  /**
   * Upload a new APK release (admin-only).
   * The controller handles file upload via multer and passes the saved file info here.
   */
  static async createRelease(data: {
    version: string;
    buildNumber: number;
    platform?: string;
    fileName: string;
    fileSizeBytes: number;
    releaseNotes?: string;
    uploadedById?: string;
  }) {
    const platform = data.platform || 'android';

    // Mark all previous releases for this platform as NOT latest
    await prisma.appRelease.updateMany({
      where: { platform, isLatest: true },
      data: { isLatest: false },
    });

    const release = await prisma.appRelease.create({
      data: {
        version: data.version,
        buildNumber: data.buildNumber,
        platform,
        fileName: data.fileName,
        fileSizeBytes: data.fileSizeBytes,
        releaseNotes: data.releaseNotes || null,
        isLatest: true,
        uploadedById: data.uploadedById || null,
      },
    });

    logger.info(`[AppRelease] New ${platform} release uploaded: v${data.version}+${data.buildNumber} (${data.fileName})`);
    return release;
  }

  /** Get the latest release for a platform */
  static async getLatest(platform: string = 'android') {
    let release = await prisma.appRelease.findFirst({
      where: { platform, isLatest: true },
      orderBy: { createdAt: 'desc' },
    });

    if (!release) {
      // Auto-detect default release file in releases directory if present
      const defaultFileName = 'vinylflix-v1.0.0.apk';
      const defaultFilePath = path.join(RELEASES_DIR, defaultFileName);
      if (fs.existsSync(defaultFilePath)) {
        const stats = fs.statSync(defaultFilePath);
        release = await prisma.appRelease.create({
          data: {
            version: '1.0.0',
            buildNumber: 1,
            platform: 'android',
            fileName: defaultFileName,
            fileSizeBytes: stats.size,
            releaseNotes: 'Official Vinylflix Android release with offline downloads, watch history, and OTT streaming.',
            isLatest: true,
          },
        });
      }
    }

    if (!release) throw new NotFoundError(`No ${platform} release available yet`);
    return release;
  }

  /** Increment download count and return the file path */
  static async downloadLatest(platform: string = 'android') {
    const release = await this.getLatest(platform);

    const filePath = path.join(RELEASES_DIR, release.fileName);
    if (!fs.existsSync(filePath)) {
      throw new NotFoundError('Release file not found on server. Please contact support.');
    }

    // Increment download counter
    await prisma.appRelease.update({
      where: { id: release.id },
      data: { downloadCount: { increment: 1 } },
    });

    return { release, filePath };
  }

  /** List all releases */
  static async list(params: { platform?: string; limit?: number; offset?: number }) {
    const where: any = {};
    if (params.platform) where.platform = params.platform;

    const [releases, total] = await Promise.all([
      prisma.appRelease.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: params.limit || 20,
        skip: params.offset || 0,
      }),
      prisma.appRelease.count({ where }),
    ]);

    return { releases, total };
  }

  /** Delete a release (admin) */
  static async deleteRelease(id: string) {
    const release = await prisma.appRelease.findUnique({ where: { id } });
    if (!release) throw new NotFoundError('Release not found');

    // Delete file from disk
    const filePath = path.join(RELEASES_DIR, release.fileName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await prisma.appRelease.delete({ where: { id } });
    logger.info(`[AppRelease] Deleted release: v${release.version}+${release.buildNumber}`);
    return release;
  }
}
