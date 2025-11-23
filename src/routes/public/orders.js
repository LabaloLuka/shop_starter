import express from 'express';
import OrderController from '../../controllers/OrderController.js';

const router = express.Router();

router.post('/', OrderController.create);
router.get('/:orderId', OrderController.getOrder);

export default router;
