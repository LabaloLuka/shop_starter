import express from 'express';
import ProductController from '../../controllers/ProductController.js';
import { authenticateToken, requireAdmin } from '../../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAdmin);

router.get('/', ProductController.getAllProducts);
router.get('/:id', ProductController.getProductAdmin);
router.post('/', ProductController.createProduct);
router.put('/:id', ProductController.updateProduct);
router.delete('/:id', ProductController.deleteProduct);
router.post('/:id/labels', ProductController.assignLabel);
router.delete('/:id/labels/:labelId', ProductController.removeLabel);

export default router;
