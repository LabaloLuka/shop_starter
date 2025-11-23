import express from 'express';
import BannerController from '../../controllers/BannerController.js';
import { authenticateToken, requireAdmin } from '../../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAdmin);

router.get('/', BannerController.getAll);
router.get('/:id', BannerController.getById);
router.post('/', BannerController.create);
router.put('/:id', BannerController.update);
router.delete('/:id', BannerController.delete);

export default router;
