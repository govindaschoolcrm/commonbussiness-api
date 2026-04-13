const express = require('express');
const router = express.Router();
const authenticateJWT = require('../middleware/auth');
const { imageUpload } = require('../middleware/fileUpload');

// Controllers
const AuthController       = require('../controller/AuthController');
const BannerController     = require('../controller/BannerController');
const AboutController      = require('../controller/AboutController');
const ServicesController   = require('../controller/ServicesController');
const TestimonialsController = require('../controller/TestimonialsController');
const GalleryController    = require('../controller/GalleryController');
const BlogController       = require('../controller/BlogController');
const ContactController    = require('../controller/ContactController');
const SettingsController   = require('../controller/SettingsController');

// ============================================================
// AUTH ROUTES
// ============================================================
router.post('/api/auth/register', AuthController.register);
router.post('/api/auth/login',    AuthController.login);
router.post('/api/auth/refresh',  AuthController.refresh);
// Protected auth
router.get('/api/auth/me',             authenticateJWT, AuthController.me);
router.post('/api/auth/change-password', authenticateJWT, AuthController.changePassword);

// ============================================================
// PUBLIC ROUTES (no JWT)
// ============================================================
router.get('/api/settings',       SettingsController.get);
router.get('/api/banners',        BannerController.getAll);
router.get('/api/about',          AboutController.get);
router.get('/api/services',       ServicesController.getAll);
router.get('/api/services/:slug', ServicesController.getBySlug);
router.get('/api/testimonials',   TestimonialsController.getAll);
router.get('/api/gallery',        GalleryController.getAll);
router.get('/api/blogs',          BlogController.getAll);
router.get('/api/blogs/latest',   BlogController.getLatest);
router.get('/api/blogs/:slug',    BlogController.getBySlug);
router.post('/api/contact',       ContactController.submit);

// ============================================================
// ADMIN ROUTES (JWT required)
// ============================================================

// Settings
router.get('/api/admin/settings', authenticateJWT, SettingsController.getAdmin);
router.put('/api/admin/settings', authenticateJWT, SettingsController.update);

// Banners
router.get('/api/admin/banners',      authenticateJWT, BannerController.getAllAdmin);
router.post('/api/admin/banners',     authenticateJWT, imageUpload.single('banner_image'), BannerController.create);
router.put('/api/admin/banners/:id',  authenticateJWT, imageUpload.single('banner_image'), BannerController.update);
router.delete('/api/admin/banners/:id', authenticateJWT, BannerController.remove);

// About
router.get('/api/admin/about',    authenticateJWT, AboutController.get);
router.post('/api/admin/about',   authenticateJWT, imageUpload.single('image'), AboutController.upsert);

// Services
router.get('/api/admin/services',        authenticateJWT, ServicesController.getAllAdmin);
router.post('/api/admin/services',       authenticateJWT, imageUpload.single('service_image'), ServicesController.create);
router.put('/api/admin/services/:id',    authenticateJWT, imageUpload.single('service_image'), ServicesController.update);
router.delete('/api/admin/services/:id', authenticateJWT, ServicesController.remove);

// Testimonials
router.get('/api/admin/testimonials',        authenticateJWT, TestimonialsController.getAllAdmin);
router.post('/api/admin/testimonials',       authenticateJWT, imageUpload.single('avatar'), TestimonialsController.create);
router.put('/api/admin/testimonials/:id',    authenticateJWT, imageUpload.single('avatar'), TestimonialsController.update);
router.delete('/api/admin/testimonials/:id', authenticateJWT, TestimonialsController.remove);

// Gallery
router.get('/api/admin/gallery',        authenticateJWT, GalleryController.getAllAdmin);
router.post('/api/admin/gallery',       authenticateJWT, imageUpload.single('gallery_image'), GalleryController.create);
router.put('/api/admin/gallery/:id',    authenticateJWT, imageUpload.single('gallery_image'), GalleryController.update);
router.delete('/api/admin/gallery/:id', authenticateJWT, GalleryController.remove);

// Blogs
router.get('/api/admin/blogs',        authenticateJWT, BlogController.getAllAdmin);
router.post('/api/admin/blogs',       authenticateJWT, imageUpload.single('blog_image'), BlogController.create);
router.put('/api/admin/blogs/:id',    authenticateJWT, imageUpload.single('blog_image'), BlogController.update);
router.delete('/api/admin/blogs/:id', authenticateJWT, BlogController.remove);

// Contacts
router.get('/api/admin/contacts',          authenticateJWT, ContactController.getAll);
router.get('/api/admin/contacts/:id',      authenticateJWT, ContactController.getById);
router.put('/api/admin/contacts/:id',      authenticateJWT, ContactController.updateStatus);
router.delete('/api/admin/contacts/:id',   authenticateJWT, ContactController.remove);

exports.router = router;
