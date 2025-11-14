const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const auth = require('../middlewares/auth');

// @route   GET /api/revenue/all
// @desc    Get all revenue statistics
// @access  Private/Admin
router.get('/all', auth, async (req, res) => {
  try {
    const Order = mongoose.model('Order');
    
    // Get all orders with completed payments (regardless of order status)
    const orders = await Order.find({
      'paymentIntent.status': 'Completed'
    });
    
    // Calculate total revenue (only COD)
    const total = orders.reduce((acc, order) => acc + (order.paymentIntent?.amount || 0), 0);
    const cod = orders
      .filter(order => order.paymentIntent?.method === 'Cash on Delivery')
      .reduce((acc, order) => acc + (order.paymentIntent?.amount || 0), 0);

    res.json({ total, cod });
  } catch (error) {
    console.error('Error fetching revenue stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
