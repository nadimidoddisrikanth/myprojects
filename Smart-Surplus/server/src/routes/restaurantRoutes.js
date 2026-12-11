const express = require('express');
const router = express.Router();
const RestaurantController = require('../controllers/restaurantController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

router.get('/', RestaurantController.getRestaurants);
router.get('/dashboard', authenticateToken, authorizeRoles('RESTAURANT'), RestaurantController.getDashboard);
router.get('/orders', authenticateToken, authorizeRoles('RESTAURANT'), RestaurantController.getRestaurantOrders);
router.patch('/profile', authenticateToken, authorizeRoles('RESTAURANT'), RestaurantController.updateProfile);
router.get('/:id', RestaurantController.getRestaurantById);

module.exports = router;
