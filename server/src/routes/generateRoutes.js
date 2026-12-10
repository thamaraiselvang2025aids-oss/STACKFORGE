import { Router } from 'express';
import {
  validateConfig,
  buildArchitecture,
  previewCode,
  exportZip,
} from '../controllers/generateController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.post('/validate', validateConfig);
router.post('/architecture', buildArchitecture);
router.post('/preview', previewCode);
router.post('/export', exportZip);

export default router;
