const express = require('express');
const router = express.Router();
const OrganisationController = require('../controllers/organisationController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

router.get('/bulk-listings', OrganisationController.getBulkListings);
router.get('/me', authenticateToken, authorizeRoles('ORGANISATION', 'ADMIN'), OrganisationController.getMe);
router.post('/bulk-orders', authenticateToken, authorizeRoles('ORGANISATION', 'ADMIN'), OrganisationController.createBulkOrder);

module.exports = router;
