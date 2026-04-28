const mongoose = require("mongoose");

const OrderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
  name: { type: String, trim: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true }
});

const OrderSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    customerSessionId: { type: String, trim: true },
    customerName: { type: String, trim: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: "Vendor", required: true },
    items: [OrderItemSchema],
    fulfillmentType: { type: String, enum: ["delivery", "pickup"], required: true },
    status: {
      type: String,
      enum: ["new", "packed", "ready", "pickup-ready", "out-for-delivery", "delivered", "picked-up"],
      default: "new"
    },
    deliveryFee: { type: Number, default: 0 },
    total: { type: Number, required: true },
    distanceKm: { type: Number, default: 0 },
    customerLocation: {
      address: { type: String, trim: true },
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", OrderSchema);
