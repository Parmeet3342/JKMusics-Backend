const Order = require("../models/order");

class OrderRepository {
  async create(orderData, session = null) {
    if (session) {
      const [order] = await Order.create([orderData], { session });

      return order;
    }

    return await Order.create(orderData);
  }

  async findById(id, session = null) {
    let query = Order.findById(id)
      .populate("user", "firstName lastName email phone")
      .populate("items.product", "name slug sku productType thumbnail");

    if (session) {
      query = query.session(session);
    }

    return await query;
  }

  async findByOrderNumber(orderNumber) {
    return await Order.findOne({ orderNumber })
      .populate("user", "firstName lastName email phone")
      .populate("items.product", "name slug sku productType thumbnail");
  }

  async findAll(filter = {}) {
    return await Order.find(filter)
      .populate("user", "firstName lastName email phone")
      .populate("items.product", "name slug sku productType thumbnail")
      .sort({
        createdAt: -1,
      });
  }

  async findByUser(userId) {
    return await Order.find({
      user: userId,
    })
      .populate("items.product", "name slug sku productType thumbnail")
      .sort({
        createdAt: -1,
      });
  }

  // UPDATE ORDER

  async update(id, updateData, session = null) {
    let query = Order.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate("user", "firstName lastName email phone")
      .populate("items.product", "name slug sku productType thumbnail");

    if (session) {
      query = query.session(session);
    }

    return await query;
  }

  // MARK ORDER AS CANCELLED

  async markAsCancelled(orderId, allowedStatuses, session = null) {
    let query = Order.findOneAndUpdate(
      {
        _id: orderId,
        orderStatus: {
          $in: allowedStatuses,
        },
      },
      {
        $set: {
          orderStatus: "Cancelled",
        },
      },
      {
        new: true,
        runValidators: true,
      },
    )
      .populate("user", "firstName lastName email phone")
      .populate("items.product", "name slug sku productType thumbnail");

    if (session) {
      query = query.session(session);
    }

    return await query;
  }

  // DELETE ORDER

  async delete(id, session = null) {
    let query = Order.findByIdAndDelete(id);

    if (session) {
      query = query.session(session);
    }

    return await query;
  }

  async findByRazorpayOrderId(razorpayOrderId, userId = null) {
    const filter = {
      razorpayOrderId,
    };

    if (userId) {
      filter.user = userId;
    }

    return await Order.findOne(filter)
      .populate("user", "firstName lastName email phone")
      .populate("items.product", "name slug sku productType thumbnail");
  }
}

module.exports = new OrderRepository();
