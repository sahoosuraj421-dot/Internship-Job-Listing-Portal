const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const { requireAdmin, requireUser, optionalUser } = require('../middleware/auth');
const opp = require('../controllers/opportunityController');
const app = require('../controllers/applicationController');
const admin = require('../controllers/adminController');
const auth = require('../controllers/authController');
const upload = require('../controllers/uploadController');

const strict = (max) => rateLimit({
  windowMs: 15 * 60 * 1000,
  max,
  message: { success: false, message: 'Too many attempts, please try again later.' },
});

// Public opportunities
router.get('/opportunities', opp.list);
router.get('/opportunities/:id', opp.getOne);

// Resume upload & retrieval
router.post('/uploads/resume', strict(20), upload.uploadResume);
router.get('/uploads/resumes/:filename', upload.getResume);

// Applications (works for both signed-in candidates and guests)
router.post('/applications', strict(20), optionalUser, app.create);

// User authentication & candidate portal
router.post('/auth/register', strict(15), auth.register);
router.post('/auth/login', strict(15), auth.login);
router.get('/auth/me', requireUser, auth.me);
router.get('/auth/my-applications', requireUser, auth.myApplications);

// Admin
router.post('/admin/login', strict(10), admin.login);
router.use('/admin', requireAdmin);
router.get('/admin/opportunities', admin.listOpportunities);
router.post('/admin/opportunities', admin.createOpportunity);
router.put('/admin/opportunities/:id', admin.updateOpportunity);
router.delete('/admin/opportunities/:id', admin.deleteOpportunity);
router.get('/admin/applications', admin.listApplications);
router.patch('/admin/applications/:id/status', admin.updateApplicationStatus);

module.exports = router;
