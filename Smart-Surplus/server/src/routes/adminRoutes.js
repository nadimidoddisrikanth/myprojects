const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// All admin routes protected with role 'ADMIN'
router.use(authenticateToken, authorizeRoles('ADMIN'));

router.get('/dashboard', AdminController.getDashboard);
router.get('/users', AdminController.getUsers);
router.patch('/users/:id/status', AdminController.updateUserStatus);
router.get('/restaurants', AdminController.getRestaurants);
router.patch('/restaurants/:id/approval', AdminController.updateRestaurantApproval);
router.get('/listings', AdminController.getListings);
router.patch('/listings/:id/status', AdminController.updateListingStatus);
router.get('/orders', AdminController.getOrders);
router.get('/food-rescue', AdminController.getFoodRescue);
router.get('/reports', AdminController.getReports);
router.patch('/reports/:id/status', AdminController.updateReportStatus);
router.post('/categories', AdminController.createCategory);

module.exports = router;
