import express from 'express';
import CartController from '../../controllers/CartController.js';

const router = express.Router();

router.post('/', CartController.create);
router.get('/:cartToken', CartController.getCart);
router.post('/:cartToken/items', CartController.addItem);
router.put('/:cartToken/items/:itemId', CartController.updateItem);
router.delete('/:cartToken/items/:itemId', CartController.removeItem);

export default router;
