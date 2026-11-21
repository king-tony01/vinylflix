import { Router } from 'express';
import { CrashReportController } from './crash-report.controller.js';
import { authenticate, optionalAuthenticate, requireRole } from '../../middleware/auth.middleware.js';

const router = Router();

// Public-facing crash submission (optionalAuthenticate so guest crashes are accepted)
router.post('/', optionalAuthenticate, CrashReportController.submit);

// Admin-only endpoints
router.get('/', authenticate, requireRole('ADMIN', 'FINANCE_RISK_ADMIN'), CrashReportController.list);
router.get('/stats', authenticate, requireRole('ADMIN', 'FINANCE_RISK_ADMIN'), CrashReportController.stats);
router.get('/:id', authenticate, requireRole('ADMIN', 'FINANCE_RISK_ADMIN'), CrashReportController.getById);
router.patch('/:id/resolve', authenticate, requireRole('ADMIN', 'FINANCE_RISK_ADMIN'), CrashReportController.resolve);

export default router;
