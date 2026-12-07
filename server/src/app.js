const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const authRoutes = require('./routes/auth.routes');
const fileRoutes = require('./routes/file.routes');
const folderRoutes = require('./routes/folder.routes');
const albumRoutes = require('./routes/album.routes');
const shareRoutes = require('./routes/share.routes');
const { protect } = require('./middleware/auth.middleware');
const {
  getFavorites,
  getTrash,
  getStorageAnalytics,
} = require('./controllers/vault.controller');
const { notFoundHandler, errorHandler } = require('./middleware/error.middleware');

const app = express();

// 1. Security HTTP headers
app.use(helmet());

// 2. CORS - allow only our frontend origin to send requests & credentials
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// 3. Global API rate limiter (protects against abuse / brute force)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // max requests per IP per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.',
  },
});
app.use('/api', apiLimiter);

// 4. Request logging & body parsers
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// 5. Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'MyVault API is running',
    timestamp: new Date().toISOString(),
  });
});

// Auth & Resource Routes
app.use('/api/auth', authRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/folders', folderRoutes);
app.use('/api/albums', albumRoutes);
app.use('/api/share', shareRoutes);
app.get('/api/favorites', protect, getFavorites);
app.get('/api/trash', protect, getTrash);
app.get('/api/storage/analytics', protect, getStorageAnalytics);

// 6. 404 & centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
