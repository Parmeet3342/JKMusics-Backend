const OrderService = require("../services/order.service");

class OrderController {
  // CREATE ORDER

  async createOrder(req, res, next) {
    try {
      const result = await OrderService.createOrder(req.user.id, req.body);

      return res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET MY ORDERS

  async getMyOrders(req, res, next) {
    try {
      const result = await OrderService.getMyOrders(req.user.id);

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET ORDER BY ID

  async getOrderById(req, res, next) {
    try {
      const result = await OrderService.getOrderById(
        req.params.orderId,
        req.user.id,
      );

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET ALL ORDERS - ADMIN

  async getAllOrders(req, res, next) {
    try {
      const result = await OrderService.getAllOrders();

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // UPDATE ORDER STATUS - ADMIN

  async updateOrderStatus(req, res, next) {
    try {
      const result = await OrderService.updateOrderStatus(
        req.params.orderId,
        req.body.orderStatus,
      );

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // UPDATE PAYMENT STATUS - ADMIN

  async updatePaymentStatus(req, res, next) {
    try {
      const result = await OrderService.updatePaymentStatus(
        req.params.orderId,
        req.body.paymentStatus,
        req.body.paymentId || "",
      );

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // CANCEL MY ORDER - CUSTOMER

  async cancelMyOrder(req, res, next) {
    try {
      const result = await OrderService.cancelMyOrder(
        req.params.orderId,
        req.user.id,
      );

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // CANCEL ORDER - ADMIN

  async cancelOrderByAdmin(req, res, next) {
    try {
      const result = await OrderService.cancelOrderByAdmin(req.params.orderId);

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new OrderController();
