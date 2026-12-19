const express = require('express');
const ctrl = require('../controllers/applicationController');
const { uploadCsv } = require('../middleware/upload');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Every application route requires a signed-in user
router.use(requireAuth);

router.post('/upload', uploadCsv, ctrl.uploadCsv);
router.get('/', ctrl.listApplications);
router.get('/cities', ctrl.listCities);
router.get('/export', ctrl.exportApplications);
router.delete('/duplicates', ctrl.removeDuplicates);
router.patch('/:id', ctrl.updateStatus);
router.delete('/:id', ctrl.deleteApplication);

module.exports = router;
