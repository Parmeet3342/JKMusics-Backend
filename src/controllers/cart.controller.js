const CartService = require("../services/cart.service");

class CartController {
  async getCart(req, res, next) {
    try {
      const result = await CartService.getCart(req.user.id);

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async addToCart(req, res, next) {
    try {
      const { productId, quantity } = req.body;

      const result = await CartService.addToCart(
        req.user.id,
        productId,
        quantity,
      );

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateCartItem(req, res, next) {
    try {
      const { productId } = req.params;
      const { quantity } = req.body;

      const result = await CartService.updateCartItem(
        req.user.id,
        productId,
        quantity,
      );

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async removeFromCart(req, res, next) {
    try {
      const { productId } = req.params;

      const result = await CartService.removeFromCart(req.user.id, productId);

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async clearCart(req, res, next) {
    try {
      const result = await CartService.clearCart(req.user.id);

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new CartController();
