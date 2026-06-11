const Order = require('../models/Order');
const Customer = require('../models/Customer');
const Product = require('../models/Product');

exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(tomorrow);
    dayAfter.setDate(dayAfter.getDate() + 1);

    const [
      totalCustomers,
      totalOrders,
      pendingOrders,
      deliveredOrders,
      dueToday,
      dueTomorrow,
      overdueOrders,
      revenueData,
      monthlyOrders,
      productStats,
    ] = await Promise.all([
      Customer.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ['Order Created', 'Stitching', 'Ready'] } }),
      Order.countDocuments({ status: 'Delivered' }),
      Order.find({ deliveryDate: { $gte: today, $lt: tomorrow }, status: { $ne: 'Delivered' } })
        .populate('customer', 'name phone').populate('product', 'name'),
      Order.find({ deliveryDate: { $gte: tomorrow, $lt: dayAfter }, status: { $ne: 'Delivered' } })
        .populate('customer', 'name phone').populate('product', 'name'),
      Order.find({ deliveryDate: { $lt: today }, status: { $ne: 'Delivered' } })
        .populate('customer', 'name phone').populate('product', 'name'),
      Order.aggregate([{ $group: { _id: null, total: { $sum: '$price' }, count: { $sum: 1 } } }]),
      Order.aggregate([
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            count: { $sum: 1 },
            revenue: { $sum: '$price' },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
      Order.aggregate([
        { $group: { _id: '$product', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
        { $unwind: '$product' },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        totalCustomers,
        totalOrders,
        pendingOrders,
        deliveredOrders,
        totalRevenue: revenueData[0]?.total || 0,
        dueToday,
        dueTomorrow,
        overdueOrders,
        monthlyOrders,
        topProducts: productStats,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
