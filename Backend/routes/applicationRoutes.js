const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const apiLimiter = require('../middlewares/apiLimiter');
const applicationController = require('../controllers/applicationController');

router.post('/projects/:projectId/apply', apiLimiter, applicationController.applyToProject);
router.get('/applications/my-projects', auth, applicationController.getMyProjectApplications);
router.put('/applications/:applicationId/status', auth, applicationController.updateApplicationStatus);
router.delete('/applications/:applicationId', auth, applicationController.deleteApplication);

module.exports = router;
