const Order = require('../models/Order');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private (Customer)
const createOrder = async (req, res) => {
  try {
    const { fuelType, quantity, pricePerLiter, address, coordinates } = req.body;
    console.log("CREATE ORDER REQ BODY:", req.body);

    const missing = [];
    if (!fuelType) missing.push('fuelType');
    if (!quantity) missing.push('quantity');
    if (!pricePerLiter) missing.push('pricePerLiter');
    if (!address) missing.push('address');
    if (!coordinates) missing.push('coordinates');

    if (missing.length > 0) {
      return res.status(400).json({ message: `Missing required fields: ${missing.join(', ')}` });
    }

    const totalAmount = quantity * pricePerLiter;

    const order = await Order.create({
      customer: req.user._id,
      fuelType,
      quantity,
      pricePerLiter,
      totalAmount,
      address,
      coordinates
    });

    res.status(201).json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/mine
// @access  Private (Customer)
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get all pending orders
// @route   GET /api/orders/pending
// @access  Private (Driver)
const getPendingOrders = async (req, res) => {
  try {
    const orders = await Order.find({ status: 'Pending' }).populate('customer', 'name phone').sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Accept an order
// @route   PUT /api/orders/:id/accept
// @access  Private (Driver)
const acceptOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.status !== 'Pending') {
      return res.status(400).json({ message: 'Order is no longer pending' });
    }

    order.status = 'Accepted';
    order.driver = req.user._id;
    await order.save();

    res.status(200).json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Deliver an order
// @route   PUT /api/orders/:id/deliver
// @access  Private (Driver)
const deliverOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.driver.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to deliver this order' });
    }

    order.status = 'Delivered';
    await order.save();

    res.status(200).json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get driver's completed orders for the present day
// @route   GET /api/orders/driver/completed
// @access  Private (Driver)
const getDriverCompletedOrders = async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const orders = await Order.find({
      driver: req.user._id,
      status: 'Delivered',
      updatedAt: { $gte: startOfDay }
    }).sort({ updatedAt: -1 });

    res.status(200).json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getPendingOrders,
  getDriverCompletedOrders,
  acceptOrder,
  deliverOrder
};
