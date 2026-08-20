const CartRepository = require("../repositories/cart.repository");
const ProductRepository = require("../repositories/product.repository");

class CartService {
  calculateTotals(items) {
    const subtotal = items.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );

    // These are currently fixed because
    // discount/tax/shipping calculation has not been implemented yet.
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

  async getCart(userId) {
    let cart = await CartRepository.findByUser(userId);

    if (!cart) {
      cart = await CartRepository.create({
        user: userId,
        items: [],
        subtotal: 0,
        total: 0,
      });
    }

    return {
      success: true,
      message: "Cart fetched successfully",
      data: cart,
    };
  }

  async addToCart(userId, productId, quantity) {
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Quantity must be a positive integer");
    }
    const product = await ProductRepository.findById(productId);

    if (!product) {
      throw new Error("Product not found");
    }

    if (!product.isActive) {
      throw new Error("Product is not available");
    }

    if (!product.inventory?.inStock) {
      throw new Error("Product is out of stock");
    }

    if (product.inventory.stock < quantity) {
      throw new Error(
        `Only ${product.inventory.stock} item(s) available in stock`,
      );
    }

    let cart = await CartRepository.findByUser(userId);

    if (!cart) {
      cart = await CartRepository.create({
        user: userId,
        items: [
          {
            product: product._id,
            quantity,
            price: product.pricing.sellingPrice,
          },
        ],
        ...this.calculateTotals([
          {
            quantity,
            price: product.pricing.sellingPrice,
          },
        ]),
      });

      return {
        success: true,
        message: "Product added to cart successfully",
        data: cart,
      };
    }

    const existingItemIndex = cart.items.findIndex(
      (item) => String(item.product?._id || item.product) === String(productId),
    );

    if (existingItemIndex !== -1) {
      const existingItem = cart.items[existingItemIndex];

      const newQuantity = existingItem.quantity + quantity;

      if (product.inventory.stock < newQuantity) {
        throw new Error(
          `Only ${product.inventory.stock} item(s) available in stock`,
        );
      }

      existingItem.quantity = newQuantity;
      existingItem.price = product.pricing.sellingPrice;
    } else {
      cart.items.push({
        product: product._id,
        quantity,
        price: product.pricing.sellingPrice,
      });
    }

    const totals = this.calculateTotals(cart.items);
    ((cart.subtotal = totals.subtotal), (cart.total = totals.total));

    await cart.save();

    const updatedCart = await CartRepository.findByUser(userId);

    return {
      success: true,
      message: "Product added to cart successfully",
      data: updatedCart,
    };
  }

  async updateCartItem(userId, productId, quantity) {
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Quantity must be a positive integer");
    }
    const product = await ProductRepository.findById(productId);

    if (!product) {
      throw new Error("Product not found");
    }

    if (!product.isActive) {
      throw new Error("Product is not available");
    }

    if (!product.inventory.inStock) {
      throw new Error("Product is out of stock");
    }

    if (quantity > product.inventory.stock) {
      throw new Error(
        `Only ${product.inventory.stock} item(s) available in stock`,
      );
    }

    const cart = await CartRepository.findByUser(userId);

    if (!cart) {
      throw new Error("Cart not found");
    }

    const item = cart.items.find(
      (cartItem) =>
        String(cartItem.product?._id || cartItem.product) === String(productId),
    );

    if (!item) {
      throw new Error("Product not found in cart");
    }

    item.quantity = quantity;

    item.price = product.pricing.sellingPrice;

    const totals = this.calculateTotals(cart.items);

    cart.total = totals.total;
    cart.subtotal = totals.subtotal;

    await cart.save();

    const updatedCart = await CartRepository.findByUser(userId);

    return {
      success: true,
      message: "Cart item updated successfully",
      data: updatedCart,
    };
  }

  async removeFromCart(userId, productId) {
    const cart = await CartRepository.findByUser(userId);

    if (!cart) {
      throw new Error("Cart not found");
    }

    const item = cart.items.find(
      (cartItem) =>
        String(cartItem.product?._id || cartItem.product) === String(productId),
    );

    if (!item) {
      throw new Error("Product not found in cart");
    }

    // Reduce quantity by 1
    if (item.quantity > 1) {
      item.quantity -= 1;
    } else {
      // Remove product completely when quantity reaches 0
      cart.items = cart.items.filter(
        (cartItem) =>
          String(cartItem.product?._id || cartItem.product) !==
          String(productId),
      );
    }

    const totals = this.calculateTotals(cart.items);

    cart.subtotal = totals.subtotal;
    cart.total = totals.total;

    await cart.save();

    const updatedCart = await CartRepository.findByUser(userId);

    return {
      success: true,
      message: "Cart item removed successfully",
      data: updatedCart,
    };
  }

  // ==========================================
  // CLEAR CART
  // ==========================================

  async clearCart(userId) {
    const cart = await CartRepository.findByUser(userId);

    if (!cart) {
      throw new Error("Cart not found");
    }

    cart.items = [];
    cart.subtotal = 0;
    cart.total = 0;

    await cart.save();

    return {
      success: true,
      message: "Cart cleared successfully",
      data: cart,
    };
  }
}

module.exports = new CartService();
