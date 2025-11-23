import express from 'express';
import LabelController from '../../controllers/LabelController.js';
import { authenticateToken, requireAdmin } from '../../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAdmin);

router.get('/', LabelController.getAll);
router.get('/:id', LabelController.getById);
router.post('/', LabelController.create);
router.put('/:id', LabelController.update);
router.delete('/:id', LabelController.delete);

export default router;
