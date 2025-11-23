import express from 'express';
import ConfigController from '../../controllers/ConfigController.js';

const router = express.Router();

router.get('/', ConfigController.getConfig);

export default router;
