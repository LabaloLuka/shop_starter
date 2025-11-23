import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import { initDatabase } from './config/schema.js';
import appConfig from './config/app.js';
import { errorHandler } from './util/errorHandler.js';

// Routes
import authRoutes from './routes/auth.js';
import adminProductRoutes from './routes/admin/products.js';
import adminLabelRoutes from './routes/admin/labels.js';
import adminCategoryRoutes from './routes/admin/categories.js';
import adminOrderRoutes from './routes/admin/orders.js';
import adminBannerRoutes from './routes/admin/banners.js';
import adminSettingsRoutes from './routes/admin/settings.js';
import adminActivityRoutes from './routes/admin/activity.js';
import publicProductRoutes from './routes/public/products.js';
import publicCartRoutes from './routes/public/cart.js';
import publicOrderRoutes from './routes/public/orders.js';
import publicConfigRoutes from './routes/public/config.js';

dotenv.config();

// Initialize database schema
initDatabase().catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Shop API is running' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin/products', adminProductRoutes);
app.use('/api/admin/labels', adminLabelRoutes);
app.use('/api/admin/categories', adminCategoryRoutes);
app.use('/api/admin/orders', adminOrderRoutes);
app.use('/api/admin/banners', adminBannerRoutes);
app.use('/api/admin/settings', adminSettingsRoutes);
app.use('/api/admin/activity', adminActivityRoutes);
app.use('/api/products', publicProductRoutes);
app.use('/api/cart', publicCartRoutes);
app.use('/api/orders', publicOrderRoutes);
app.use('/api/config', publicConfigRoutes);

// Error handler (must be last)
app.use(errorHandler);

// Start server
app.listen(appConfig.port, () => {
  console.log(`🚀 Server running on http://localhost:${appConfig.port}`);
});
