const Cart = require("../models/cart");

class CartRepository {
  // CREATE

  async create(cartData, session = null) {
    if (session) {
      const carts = await Cart.create([cartData], { session });
      return carts[0];
    }

    return await Cart.create(cartData);
  }

  // FIND BY USER

  async findByUser(userId, session = null) {
    let query = Cart.findOne({ user: userId }).populate({
      path: "items.product",
      select:
        "name slug sku productType pricing inventory thumbnail images isActive",
      populate: [
        {
          path: "category",
          select: "name slug",
        },
        {
          path: "subCategory",
          select: "name slug",
        },
        {
          path: "brand",
          select: "name slug",
        },
      ],
    });

    if (session) {
      query = query.session(session);
    }

    return await query;
  }

  // UPDATE BY USER

  async updateByUser(userId, updateData, session = null) {
    let query = Cart.findOneAndUpdate({ user: userId }, updateData, {
      new: true,
      runValidators: true,
    }).populate({
      path: "items.product",
      select:
        "name slug sku productType pricing inventory thumbnail images isActive",
    });

    if (session) {
      query = query.session(session);
    }

    return await query;
  }

  // DELETE BY USER

  async deleteByUser(userId, session = null) {
    let query = Cart.findOneAndDelete({
      user: userId,
    });

    if (session) {
      query = query.session(session);
    }

    return await query;
  }
}

module.exports = new CartRepository();
