require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const routes = require('./routes/Routes');

const app = express();
const port = process.env.PORT || 5000;

// Security
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 500, standardHeaders: true, legacyHeaders: false }));

// CORS
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000').split(',');
app.use(cors({ origin: allowedOrigins, credentials: true }));

// Static file serving for uploads
app.use('/upload/images',       express.static(path.join(__dirname, 'upload/images'),    { dotfiles: 'deny', index: false }));
app.use('/upload/banners',      express.static(path.join(__dirname, 'upload/banners'),   { dotfiles: 'deny', index: false }));
app.use('/upload/gallery',      express.static(path.join(__dirname, 'upload/gallery'),   { dotfiles: 'deny', index: false }));
app.use('/upload/blog',         express.static(path.join(__dirname, 'upload/blog'),      { dotfiles: 'deny', index: false }));
app.use('/upload/avatars',      express.static(path.join(__dirname, 'upload/avatars'),   { dotfiles: 'deny', index: false }));
app.use('/upload/services',     express.static(path.join(__dirname, 'upload/services'),  { dotfiles: 'deny', index: false }));

// Health check
app.get('/health', (req, res) => res.json({ success: 1, msg: 'CommonBiz API is running.', timestamp: new Date() }));

// Routes
app.use('/', routes.router);

// 404 handler
app.use((req, res) => res.status(404).json({ success: 0, msg: 'Route not found.' }));

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: 2, msg: 'Internal Server Error' });
});

app.listen(port, () => {
  console.log(`CommonBiz API running on port ${port}`);
});
