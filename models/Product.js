const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema(
  {
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: "Vendor", required: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, trim: true, default: "General" },
    price: { type: Number, required: true },
    stock: { type: Number, default: 0 },
    description: { type: String, trim: true },
    imageUrl: { type: String, trim: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", ProductSchema);
