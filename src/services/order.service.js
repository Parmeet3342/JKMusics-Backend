const mongoose = require("mongoose");

const OrderRepository = require("../repositories/order.repository");
const CartRepository = require("../repositories/cart.repository");
const ProductRepository = require("../repositories/product.repository");
const PaymentService = require("./payment.service");

class OrderService {
  // GENERATE ORDER NUMBER

  generateOrderNumber() {
    const timestamp = Date.now();
    const random = Math.floor(1000 + Math.random() * 9000);

    return `JKM-${timestamp}-${random}`;
  }

  // CALCULATE ORDER TOTALS

  calculateTotals(items) {
    const subtotal = items.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );

    const discount = 0;
    const shippingCharge = 0;
    const tax = 0;

    const total = subtotal - discount + shippingCharge + tax;

    return {
      subtotal,
      discount,
      shippingCharge,
      tax,
      total,
    };
  }

  // CREATE ORDER FROM CART

  async createOrder(userId, orderData) {
    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      // GET CART

      const cart = await CartRepository.findByUser(userId, session);

      if (!cart) {
        throw new Error("Cart not found");
      }

      if (!cart.items || cart.items.length === 0) {
        throw new Error("Cart is empty");
      }

      // PREPARE ORDER ITEMS

      const orderItems = [];

      for (const cartItem of cart.items) {
        const productId = cartItem.product?._id || cartItem.product;

        // FIND PRODUCT

        const product = await ProductRepository.findById(productId, session);

        if (!product) {
          throw new Error(`Product not found: ${productId}`);
        }

        // PRODUCT STATUS

        if (!product.isActive) {
          throw new Error(`${product.name} is no longer available`);
        }

        // STOCK CHECK

        if (!product.inventory?.inStock) {
          throw new Error(`${product.name} is currently out of stock`);
        }

        if (product.inventory.stock < cartItem.quantity) {
          throw new Error(
            `Only ${product.inventory.stock} item(s) of ${product.name} available in stock`,
          );
        }

        // PRICE

        const price = product.pricing.sellingPrice;

        const itemTotal = price * cartItem.quantity;

        // PRODUCT SNAPSHOT

        orderItems.push({
          product: product._id,
          name: product.name,
          sku: product.sku,
          quantity: cartItem.quantity,
          price,
          itemTotal,
        });
      }

      // ==========================================
      // CALCULATE TOTALS
      // ==========================================

      const totals = this.calculateTotals(orderItems);

      // ==========================================
      // ORDER NUMBER
      // ==========================================

      const orderNumber = this.generateOrderNumber();

      // ==========================================
      // REDUCE STOCK ATOMICALLY
      // ==========================================

      for (const item of orderItems) {
        const updatedProduct = await ProductRepository.reduceStock(
          item.product,
          item.quantity,
          session,
        );

        if (!updatedProduct) {
          throw new Error(
            `Unable to reserve ${item.quantity} item(s) of ${item.name}. Stock may have changed.`,
          );
        }
      }

      // ==========================================
      // CREATE ORDER
      // ==========================================

      const order = await OrderRepository.create(
        {
          orderNumber,

          user: userId,

          items: orderItems,

          shippingAddress: orderData.shippingAddress,

          subtotal: totals.subtotal,

          discount: totals.discount,

          shippingCharge: totals.shippingCharge,

          tax: totals.tax,

          total: totals.total,

          paymentMethod: orderData.paymentMethod,

          notes: orderData.notes || "",

          orderStatus: "Pending",

          paymentStatus: "Pending",
        },
        session,
      );

      // ==========================================
      // CLEAR CART
      // ==========================================

      cart.items = [];
      cart.subtotal = 0;
      cart.total = 0;

      await cart.save({
        session,
      });

      // ==========================================
      // COMMIT
      // ==========================================

      await session.commitTransaction();

      // ==========================================
      // GET CREATED ORDER
      // ==========================================

      const createdOrder = await OrderRepository.findById(order._id);

      return {
        success: true,
        message: "Order created successfully",
        data: createdOrder,
      };
    } catch (error) {
      if (session.inTransaction()) {
        await session.abortTransaction();
      }

      throw error;
    } finally {
      await session.endSession();
    }
  }

  // ==========================================
  // CUSTOMER CANCELLATION
  // ==========================================

  async cancelMyOrder(orderId, userId) {
    return await this.cancelOrderInternal({
      orderId,
      userId,
      isAdmin: false,
    });
  }

  // ==========================================
  // ADMIN CANCELLATION
  // ==========================================

  async cancelOrderByAdmin(orderId) {
    return await this.cancelOrderInternal({
      orderId,
      userId: null,
      isAdmin: true,
    });
  }

  // ==========================================
  // COMMON CANCELLATION LOGIC
  // ==========================================

  async cancelOrderInternal({ orderId, userId = null, isAdmin = false }) {
    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      // ==========================================
      // FIND ORDER
      // ==========================================

      const order = await OrderRepository.findById(orderId, session);

      if (!order) {
        throw new Error("Order not found");
      }

      // ==========================================
      // CUSTOMER OWNERSHIP
      // ==========================================

      if (!isAdmin) {
        if (String(order.user._id) !== String(userId)) {
          throw new Error("You are not authorized to cancel this order");
        }
      }

      // ==========================================
      // ALREADY CANCELLED
      // ==========================================

      if (order.orderStatus === "Cancelled") {
        throw new Error("Order is already cancelled");
      }

      // ==========================================
      // CHECK CANCELLATION STATUS
      // ==========================================

      const cancellableStatuses = ["Pending", "Confirmed", "Processing"];

      if (!cancellableStatuses.includes(order.orderStatus)) {
        throw new Error(
          `Order cannot be cancelled when status is ${order.orderStatus}`,
        );
      }

      // ==========================================
      // PAYMENT VALIDATION
      // ==========================================

      if (
        order.paymentStatus === "Refunded" ||
        order.paymentStatus === "Partially Refunded"
      ) {
        throw new Error("This order has already been refunded");
      }

      // ==========================================
      // PAID ORDER
      // ==========================================

      if (order.paymentStatus === "Paid") {
        // ==========================================
        // RAZORPAY REFUND
        // ==========================================

        if (order.paymentMethod !== "Razorpay") {
          throw new Error(
            "Paid order cannot be automatically refunded for this payment method",
          );
        }

        if (!order.paymentId) {
          throw new Error("Payment ID is missing. Unable to process refund");
        }

        // ==========================================
        // PROCESS REFUND
        // ==========================================

        await PaymentService.refundPayment(order._id);
      }

      // ==========================================
      // RESTORE STOCK
      // ==========================================

      for (const item of order.items) {
        const productId = item.product?._id || item.product;

        const restoredProduct = await ProductRepository.restoreStock(
          productId,
          item.quantity,
          session,
        );

        if (!restoredProduct) {
          throw new Error(`Unable to restore stock for ${item.name}`);
        }
      }

      // ==========================================
      // MARK ORDER AS CANCELLED
      // ==========================================

      const updatedOrder = await OrderRepository.markAsCancelled(
        orderId,
        cancellableStatuses,
        session,
      );

      if (!updatedOrder) {
        throw new Error(
          "Order could not be cancelled. It may have already been cancelled or its status changed.",
        );
      }

      // ==========================================
      // COMMIT TRANSACTION
      // ==========================================

      await session.commitTransaction();

      // ==========================================
      // GET FINAL ORDER
      // ==========================================

      const finalOrder = await OrderRepository.findById(orderId);

      return {
        success: true,
        message: isAdmin
          ? "Order cancelled successfully by admin"
          : "Order cancelled successfully",
        data: finalOrder,
      };
    } catch (error) {
      if (session.inTransaction()) {
        await session.abortTransaction();
      }

      throw error;
    } finally {
      await session.endSession();
    }
  }

  // ==========================================
  // GET ORDER BY ID
  // ==========================================

  async getOrderById(orderId, userId) {
    const order = await OrderRepository.findById(orderId);

    if (!order) {
      throw new Error("Order not found");
    }

    if (String(order.user._id) !== String(userId)) {
      throw new Error("You are not authorized to view this order");
    }

    return {
      success: true,
      message: "Order fetched successfully",
      data: order,
    };
  }

  // ==========================================
  // GET MY ORDERS
  // ==========================================

  async getMyOrders(userId) {
    const orders = await OrderRepository.findByUser(userId);

    return {
      success: true,
      message: "Orders fetched successfully",
      data: orders,
    };
  }

  // ==========================================
  // GET ALL ORDERS
  // ==========================================

  async getAllOrders() {
    const orders = await OrderRepository.findAll();

    return {
      success: true,
      message: "All orders fetched successfully",
      data: orders,
    };
  }

  // ==========================================
  // UPDATE ORDER STATUS - ADMIN
  // ==========================================

  async updateOrderStatus(orderId, newStatus) {
    const order = await OrderRepository.findById(orderId);

    if (!order) {
      throw new Error("Order not found");
    }

    // ==========================================
    // ADMIN CANCELLATION
    // ==========================================

    if (newStatus === "Cancelled") {
      return await this.cancelOrderByAdmin(orderId);
    }

    // ==========================================
    // STATUS TRANSITIONS
    // ==========================================

    const allowedTransitions = {
      Pending: ["Confirmed"],
      Confirmed: ["Processing"],
      Processing: ["Shipped"],
      Shipped: ["Delivered"],
      Delivered: [],
      Cancelled: [],
    };

    const allowedNextStatuses = allowedTransitions[order.orderStatus] || [];

    if (!allowedNextStatuses.includes(newStatus)) {
      throw new Error(
        `Order cannot be changed from ${order.orderStatus} to ${newStatus}`,
      );
    }

    const updatedOrder = await OrderRepository.update(orderId, {
      orderStatus: newStatus,
    });

    return {
      success: true,
      message: "Order status updated successfully",
      data: updatedOrder,
    };
  }

  // ==========================================
  // UPDATE PAYMENT STATUS - ADMIN
  // ==========================================

  async updatePaymentStatus(orderId, paymentStatus, paymentId = "") {
    const order = await OrderRepository.findById(orderId);

    if (!order) {
      throw new Error("Order not found");
    }

    // ==========================================
    // PREVENT MANUAL RAZORPAY PAYMENT CONFIRMATION
    // ==========================================

    if (order.paymentMethod === "Razorpay" && paymentStatus === "Paid") {
      throw new Error(
        "Razorpay payments must be marked as paid through payment verification",
      );
    }

    // ==========================================
    // PREVENT MANUAL REFUND STATUS
    // ==========================================

    if (paymentStatus === "Refunded") {
      throw new Error("Payment must be refunded through the refund process");
    }

    const updatedOrder = await OrderRepository.update(orderId, {
      paymentStatus,
      paymentId,
    });

    return {
      success: true,
      message: "Payment status updated successfully",
      data: updatedOrder,
    };
  }
}

module.exports = new OrderService();
