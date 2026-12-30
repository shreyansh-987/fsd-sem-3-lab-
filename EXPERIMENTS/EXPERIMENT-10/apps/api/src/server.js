const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const logger = require('./utils/logger');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

// Route imports
const healthRoutes = require('./routes/health.routes');
const taskRoutes = require('./routes/task.routes');
const fileRoutes = require('./routes/file.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const reportRoutes = require('./routes/report.routes');
const demoRoutes = require('./routes/demo.routes');

// Middleware imports
const { securityHeaders } = require('./middleware/security');
const { apiLimiter } = require('./middleware/rateLimiter');

const app = express();
const PORT = process.env.PORT || 5001;

// 1. Security Headers
app.use(securityHeaders);

// 2. CORS Configuration
const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? allowedOrigin : '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 3. Body Parsing & Rate Limiting
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use('/api', apiLimiter);

// 4. Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`);
  next();
});

// 5. API Routes
app.use('/api', healthRoutes);
app.use('/api', taskRoutes);
app.use('/api', fileRoutes);
app.use('/api', analyticsRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/demo', demoRoutes);

// Error Handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start server when executed directly
if (require.main === module) {
  app.listen(PORT, () => {
    logger.info(`✦ ASTRAM API Service running on http://localhost:${PORT}`);
    logger.info(`✦ Health check available at http://localhost:${PORT}/api/health`);
  });
}

module.exports = app;
