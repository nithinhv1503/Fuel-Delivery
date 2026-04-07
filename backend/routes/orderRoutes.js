const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  createOrder,
  getMyOrders,
  getPendingOrders,
  getDriverCompletedOrders,
  acceptOrder,
  deliverOrder
} = require('../controllers/orderController');

router.post('/', protect, authorize('customer'), createOrder);
router.get('/mine', protect, authorize('customer', 'admin'), getMyOrders);
router.get('/pending', protect, authorize('driver', 'admin'), getPendingOrders);
router.get('/driver/completed', protect, authorize('driver', 'admin'), getDriverCompletedOrders);
router.put('/:id/accept', protect, authorize('driver'), acceptOrder);
router.put('/:id/deliver', protect, authorize('driver'), deliverOrder);

module.exports = router;
