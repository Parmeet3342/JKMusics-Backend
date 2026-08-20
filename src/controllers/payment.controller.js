const PaymentService = require("../services/payment.service");

class PaymentController {
  // CREATE RAZORPAY ORDER

  async createPaymentOrder(req, res, next) {
    try {
      const { orderId } = req.body;

      const result = await PaymentService.createPaymentOrder(
        req.user.id,
        orderId,
      );

      return res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  // VERIFY PAYMENT

  async verifyPayment(req, res, next) {
    try {
      const { razorpayOrderId, razorpayPaymentId, razorpaySignature } =
        req.body;

      const result = await PaymentService.verifyPayment(
        req.user.id,
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
      );

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // MARK PAYMENT FAILED

  async markPaymentFailed(req, res, next) {
    try {
      const { razorpayOrderId } = req.body;

      const result = await PaymentService.markPaymentFailed(
        req.user.id,
        razorpayOrderId,
      );

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // REFUND PAYMENT - ADMIN

  async refundPayment(req, res, next) {
    try {
      const { orderId } = req.body;

      const result = await PaymentService.refundPayment(orderId);

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new PaymentController();
