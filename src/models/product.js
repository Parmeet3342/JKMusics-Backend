const mongoose = require("mongoose");

// PRODUCT IMAGE SCHEMA

const imageSchema = new mongoose.Schema({
  url: {
    type: String,
    required: true,
  },

  publicId: {
    type: String,
    required: true,
  },

  alt: {
    type: String,
    default: "",
    trim: true,
  },
});

// PRODUCT THUMBNAIL SCHEMA

const thumbnailSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      default: "",
    },

    publicId: {
      type: String,
      default: "",
    },
  },
  {
    _id: false,
  },
);

// PRODUCT SPECIFICATION SCHEMA

const specificationSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      trim: true,
    },

    value: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    _id: false,
  },
);

// PRODUCT SCHEMA

const productSchema = new mongoose.Schema(
  {
    // BASIC INFORMATION

    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      minlength: 2,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    productType: {
      type: String,
      enum: ["Instrument", "Accessory", "Equipment", "Studio Gear"],
      default: "Instrument",
    },

    warranty: {
      type: String,
      default: "",
      trim: true,
    },

    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    shortDescription: {
      type: String,
      default: "",
      maxlength: 300,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    // RELATIONSHIPS

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    subCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubCategory",
      required: true,
    },

    brand: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Brand",
      required: true,
    },

    // PRICING

    pricing: {
      mrp: {
        type: Number,
        required: true,
        min: 0,
      },

      sellingPrice: {
        type: Number,
        required: true,
        min: 0,
      },

      discountPercentage: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
      },
    },

    // INVENTORY

    inventory: {
      stock: {
        type: Number,
        default: 0,
        min: 0,
      },

      // Managed by Order system
      soldCount: {
        type: Number,
        default: 0,
        min: 0,
      },

      inStock: {
        type: Boolean,
        default: false,
      },
    },

    // THUMBNAIL

    thumbnail: {
      type: thumbnailSchema,
      default: () => ({
        url: "",
        publicId: "",
      }),
    },

    // PRODUCT IMAGES

    images: {
      type: [imageSchema],
      default: [],
    },

    // SPECIFICATIONS

    specifications: {
      type: [specificationSchema],
      default: [],
    },

    // FEATURES

    features: {
      type: [String],
      default: [],
    },

    // TAGS

    tags: {
      type: [String],
      default: [],
      index: true,
    },

    // RATINGS

    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    totalReviews: {
      type: Number,
      default: 0,
      min: 0,
    },

    // SEO

    seo: {
      metaTitle: {
        type: String,
        default: "",
        trim: true,
      },

      metaDescription: {
        type: String,
        default: "",
        trim: true,
      },

      metaKeywords: {
        type: [String],
        default: [],
      },
    },

    // STATUS

    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    // ==========================================
    // AUDIT
    // ==========================================

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

/*
 * ==========================================
 * DATABASE INDEXES
 * ==========================================
 */

productSchema.index({ name: 1 });
productSchema.index({ category: 1 });
productSchema.index({ subCategory: 1 });
productSchema.index({ brand: 1 });

productSchema.index({ isActive: 1, category: 1 });
productSchema.index({ isActive: 1, subCategory: 1 });
productSchema.index({ isActive: 1, brand: 1 });

// AUTO GENERATE SLUG

productSchema.pre("validate", function () {
  if (this.isModified("name")) {
    this.slug = this.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
});

productSchema.pre("validate", function () {
  if (this.pricing.sellingPrice > this.pricing.mrp) {
    this.invalidate(
      "pricing.sellingPrice",
      "Selling price cannot be greater than MRP",
    );
  }

  if (this.isModified("name")) {
    this.slug = this.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
});

productSchema.pre("validate", function () {
  if (this.inventory.stock < 0) {
    this.invalidate("inventory.stock", "Stock cannot be negative");
  }

  if (this.pricing.sellingPrice > this.pricing.mrp) {
    this.invalidate(
      "pricing.sellingPrice",
      "Selling price cannot be greater than MRP",
    );
  }

  if (this.isModified("name")) {
    this.slug = this.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
});

module.exports = mongoose.model("Product", productSchema);
