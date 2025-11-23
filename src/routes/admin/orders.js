import express from 'express';
import OrderController from '../../controllers/OrderController.js';
import { authenticateToken, requireAdmin } from '../../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAdmin);

router.get('/', OrderController.getAll);
router.get('/:id', OrderController.getById);
router.put('/:id/status', OrderController.updateStatus);

export default router;
