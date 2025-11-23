import express from 'express';
import SettingController from '../../controllers/SettingController.js';
import { authenticateToken, requireAdmin } from '../../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAdmin);

router.get('/', SettingController.getAll);
router.get('/:key', SettingController.getByKey);
router.put('/:key', SettingController.createOrUpdate);
router.delete('/:key', SettingController.delete);

export default router;
