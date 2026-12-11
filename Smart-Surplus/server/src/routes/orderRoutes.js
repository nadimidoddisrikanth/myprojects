const express = require('express');
const router = express.Router();
const OrderController = require('../controllers/orderController');
const { authenticateToken } = require('../middleware/auth');

router.post('/cart/validate', OrderController.validateCart);
router.post('/', authenticateToken, OrderController.createOrder);
router.get('/my-orders', authenticateToken, OrderController.getMyOrders);
router.get('/:id', authenticateToken, OrderController.getOrderById);
router.patch('/:id/status', authenticateToken, OrderController.updateOrderStatus);
router.post('/:id/cancel', authenticateToken, OrderController.cancelOrder);

module.exports = router;
