const crypto = require("crypto");

const razorpay = require("../config/razorpay");
const OrderRepository = require("../repositories/order.repository");

class PaymentService {
  // CREATE RAZORPAY ORDER

  async createPaymentOrder(userId, orderId) {
    const order = await OrderRepository.findById(orderId);

    if (!order) {
      throw new Error("Order not found");
    }

    // VERIFY ORDER OWNER

    if (String(order.user._id) !== String(userId)) {
      throw new Error("You are not authorized to pay for this order");
    }

    // PAYMENT METHOD

    if (order.paymentMethod !== "Razorpay") {
      throw new Error("This order is not configured for Razorpay payment");
    }

    // PAYMENT STATUS

    if (order.paymentStatus === "Paid") {
      throw new Error("Order is already paid");
    }

    if (order.orderStatus === "Cancelled") {
      throw new Error("Cancelled orders cannot be paid");
    }

    // PREVENT DUPLICATE RAZORPAY ORDER

    if (order.razorpayOrderId) {
      return {
        success: true,
        message: "Existing Razorpay order returned",
        data: {
          razorpayOrderId: order.razorpayOrderId,
          amount: Math.round(order.total * 100),
          currency: "INR",
          orderId: order._id,
          orderNumber: order.orderNumber,
          keyId: process.env.RAZORPAY_KEY,
        },
      };
    }

    // CONVERT INR → PAISE

    const amount = Math.round(order.total * 100);

    if (amount <= 0) {
      throw new Error("Invalid order amount");
    }

    // CREATE RAZORPAY ORDER

    const razorpayOrder = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: order.orderNumber,
      notes: {
        orderId: String(order._id),
        orderNumber: order.orderNumber,
        userId: String(userId),
      },
    });

    // SAVE RAZORPAY ORDER ID

    const updatedOrder = await OrderRepository.update(order._id, {
      razorpayOrderId: razorpayOrder.id,
    });

    if (!updatedOrder) {
      throw new Error("Failed to save Razorpay order information");
    }

    return {
      success: true,
      message: "Razorpay order created successfully",
      data: {
        razorpayOrderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        orderId: order._id,
        orderNumber: order.orderNumber,
        keyId: process.env.RAZORPAY_KEY,
      },
    };
  }

  // VERIFY RAZORPAY PAYMENT

  async verifyPayment(
    userId,
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  ) {
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      throw new Error("Payment verification data is incomplete");
    }

    // FIND OUR ORDER

    const order = await OrderRepository.findByRazorpayOrderId(
      razorpayOrderId,
      userId,
    );

    if (!order) {
      throw new Error("Razorpay order does not belong to this user");
    }

    // CHECK PAYMENT METHOD

    if (order.paymentMethod !== "Razorpay") {
      throw new Error("This order is not configured for Razorpay payment");
    }

    // CHECK ORDER STATUS

    if (order.orderStatus === "Cancelled") {
      throw new Error("Cancelled orders cannot be marked as paid");
    }

    // IDEMPOTENCY

    if (order.paymentStatus === "Paid") {
      return {
        success: true,
        message: "Payment already verified",
        data: order,
      };
    }

    // VERIFY RAZORPAY ORDER ID

    if (order.razorpayOrderId !== razorpayOrderId) {
      throw new Error("Invalid Razorpay order");
    }

    // VERIFY SIGNATURE

    const body = `${order.razorpayOrderId}|${razorpayPaymentId}`;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_SECRET)
      .update(body)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature, "utf8");

    const receivedBuffer = Buffer.from(razorpaySignature, "utf8");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      throw new Error("Invalid Razorpay payment signature");
    }

    // FETCH PAYMENT FROM RAZORPAY

    const razorpayPayment = await razorpay.payments.fetch(razorpayPaymentId);

    // VERIFY PAYMENT BELONGS TO OUR RAZORPAY ORDER

    if (razorpayPayment.order_id !== order.razorpayOrderId) {
      throw new Error("Payment does not belong to this order");
    }

    // VERIFY AMOUNT

    const expectedAmount = Math.round(order.total * 100);

    if (Number(razorpayPayment.amount) !== expectedAmount) {
      throw new Error("Payment amount does not match order amount");
    }

    // VERIFY CURRENCY

    if (razorpayPayment.currency !== "INR") {
      throw new Error("Invalid payment currency");
    }

    // VERIFY CAPTURE STATUS

    if (razorpayPayment.status !== "captured") {
      throw new Error(
        `Payment is not captured. Current status: ${razorpayPayment.status}`,
      );
    }

    // UPDATE ORDER

    const updatedOrder = await OrderRepository.update(order._id, {
      paymentStatus: "Paid",
      paymentId: razorpayPaymentId,
    });

    if (!updatedOrder) {
      throw new Error("Failed to update payment status");
    }

    return {
      success: true,
      message: "Payment verified successfully",
      data: updatedOrder,
    };
  }

  // REFUND RAZORPAY PAYMENT

  async refundPayment(orderId) {
    const order = await OrderRepository.findById(orderId);

    if (!order) {
      throw new Error("Order not found");
    }

    // PAYMENT METHOD CHECK

    if (order.paymentMethod !== "Razorpay") {
      throw new Error("This order does not use Razorpay payment");
    }

    // PAYMENT STATUS CHECK

    if (order.paymentStatus !== "Paid") {
      throw new Error("Only paid orders can be refunded");
    }

    // PAYMENT ID CHECK

    if (!order.paymentId) {
      throw new Error("Razorpay payment ID not found");
    }

    // PREVENT DUPLICATE REFUND

    if (
      order.refundStatus === "Processed" ||
      order.paymentStatus === "Refunded"
    ) {
      return {
        success: true,
        message: "Payment already refunded",
        data: order,
      };
    }

    // REFUND AMOUNT

    const refundAmount = Math.round(order.total * 100);

    if (refundAmount <= 0) {
      throw new Error("Invalid refund amount");
    }

    // MARK REFUND AS PENDING

    const pendingOrder = await OrderRepository.update(order._id, {
      refundStatus: "Pending",
    });

    if (!pendingOrder) {
      throw new Error("Unable to update refund status");
    }

    try {
      // CREATE RAZORPAY REFUND

      const refund = await razorpay.payments.refund(order.paymentId, {
        amount: refundAmount,
        notes: {
          orderId: String(order._id),
          orderNumber: order.orderNumber,
        },
      });

      // VERIFY RAZORPAY RESPONSE

      if (!refund || !refund.id) {
        throw new Error("Razorpay refund was not created");
      }

      // DETERMINE REFUND STATUS

      const refundStatus =
        refund.status === "processed" ? "Processed" : "Pending";

      const paymentStatus =
        refund.status === "processed" ? "Refunded" : "Partially Refunded";

      // SAVE REFUND DETAILS

      const updatedOrder = await OrderRepository.update(order._id, {
        paymentStatus,
        refundId: refund.id,
        refundAmount: refund.amount,
        refundStatus,
        refundedAt: refund.status === "processed" ? new Date() : null,
      });

      if (!updatedOrder) {
        throw new Error("Refund created but failed to update order");
      }

      return {
        success: true,
        message:
          refund.status === "processed"
            ? "Payment refunded successfully"
            : "Refund initiated successfully",
        data: updatedOrder,
      };
    } catch (error) {
      // MARK REFUND AS FAILED

      await OrderRepository.update(order._id, {
        refundStatus: "Failed",
      });

      throw error;
    }
  }

  // MARK PAYMENT AS FAILED

  async markPaymentFailed(userId, razorpayOrderId) {
    if (!razorpayOrderId) {
      throw new Error("Razorpay order ID is required");
    }

    // FIND ORDER

    const order = await OrderRepository.findByRazorpayOrderId(
      razorpayOrderId,
      userId,
    );

    if (!order) {
      throw new Error("Razorpay order does not belong to this user");
    }

    // VERIFY PAYMENT METHOD

    if (order.paymentMethod !== "Razorpay") {
      throw new Error("This order is not configured for Razorpay payment");
    }

    // PREVENT INVALID STATE

    if (order.orderStatus === "Cancelled") {
      throw new Error("Cancelled orders cannot have payment status changed");
    }

    if (order.paymentStatus === "Paid") {
      throw new Error("Paid order cannot be marked as failed");
    }

    if (order.paymentStatus === "Refunded") {
      throw new Error("Refunded order cannot be marked as failed");
    }

    // UPDATE PAYMENT STATUS

    const updatedOrder = await OrderRepository.update(order._id, {
      paymentStatus: "Failed",
    });

    if (!updatedOrder) {
      throw new Error("Failed to update payment status");
    }

    return {
      success: true,
      message: "Payment marked as failed",
      data: updatedOrder,
    };
  }
}

module.exports = new PaymentService();
