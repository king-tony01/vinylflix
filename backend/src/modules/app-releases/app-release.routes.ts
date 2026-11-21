import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { AppReleaseController } from './app-release.controller.js';
import { AppReleaseService } from './app-release.service.js';
import { authenticate, requireRole } from '../../middleware/auth.middleware.js';

// Ensure releases directory exists
AppReleaseService.ensureReleasesDir();

const storage = multer.diskStorage({
  destination: (_req: any, _file: any, cb: any) => {
    cb(null, AppReleaseService.getReleasesDir());
  },
  filename: (_req: any, file: any, cb: any) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname) || '.apk';
    cb(null, `vinylflix-${timestamp}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB max
  fileFilter: (_req: any, file: any, cb: any) => {
    const allowed = ['.apk', '.aab', '.ipa'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only .apk, .aab, and .ipa files are allowed'));
    }
  },
});

const router = Router();

// Public routes — anyone can check latest version & download
router.get('/latest', AppReleaseController.getLatest);
router.get('/download', AppReleaseController.download);

// Admin-only: Upload new release, list all, delete
router.post(
  '/releases',
  authenticate,
  requireRole('ADMIN', 'FINANCE_RISK_ADMIN'),
  upload.single('apk'),
  AppReleaseController.upload
);
router.get(
  '/releases',
  authenticate,
  requireRole('ADMIN', 'FINANCE_RISK_ADMIN'),
  AppReleaseController.list
);
router.delete(
  '/releases/:id',
  authenticate,
  requireRole('ADMIN', 'FINANCE_RISK_ADMIN'),
  AppReleaseController.deleteRelease
);

export default router;
