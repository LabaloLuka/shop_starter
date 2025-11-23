import express from 'express';
import ProductController from '../../controllers/ProductController.js';

const router = express.Router();

router.get('/', ProductController.getProducts);
router.get('/:id', ProductController.getProduct);

export default router;
