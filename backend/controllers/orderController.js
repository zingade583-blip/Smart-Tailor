const QRCode = require('qrcode');
const Order = require('../models/Order');

exports.getOrders = async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = {};
    if (status) query.status = status;

    let orders = await Order.find(query)
      .populate('customer', 'name phone')
      .populate('product', 'name category price')
      .populate('design', 'name imageUrl')
      .populate('worker', 'name')
      .sort({ createdAt: -1 });

    if (search) {
      orders = orders.filter(o =>
        o.orderId.toLowerCase().includes(search.toLowerCase()) ||
        o.customer?.name?.toLowerCase().includes(search.toLowerCase())
      );
    }

    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer')
      .populate('product')
      .populate('design')
      .populate('measurement')
      .populate('worker');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createOrder = async (req, res) => {
  try {
    const order = new Order(req.body);
    await order.save();

    // Generate QR code
    const trackUrl = `${process.env.CLIENT_URL}/track/${order.orderId}`;
    const qrCode = await QRCode.toDataURL(trackUrl);
    order.qrCode = qrCode;
    order.statusHistory = [{ status: 'Order Created', note: 'Order placed' }];
    await order.save();

    const populated = await order.populate(['customer', 'product', 'design', 'worker']);
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('customer').populate('product').populate('design').populate('worker');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    order.status = status;
    order.statusHistory.push({ status, note: note || '' });
    await order.save();
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteOrder = async (req, res) => {
  try {
    await Order.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Order deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Public tracking - no auth required
exports.trackOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId })
      .populate('customer', 'name phone')
      .populate('product', 'name category')
      .populate('design', 'name imageUrl');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found. Please check the Order ID.' });
    res.json({
      success: true,
      data: {
        orderId: order.orderId,
        customerName: order.customer?.name,
        product: order.product?.name,
        category: order.product?.category,
        design: order.design?.name,
        designImage: order.design?.imageUrl,
        orderDate: order.createdAt,
        deliveryDate: order.deliveryDate,
        status: order.status,
        statusHistory: order.statusHistory,
        notes: order.notes,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
