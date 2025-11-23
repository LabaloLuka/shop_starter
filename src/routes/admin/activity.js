import express from 'express';
import ActivityController from '../../controllers/ActivityController.js';
import { authenticateToken, requireAdmin } from '../../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAdmin);

router.get('/', ActivityController.getAll);
router.get('/:id', ActivityController.getById);

export default router;
