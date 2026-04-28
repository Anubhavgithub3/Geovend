const express = require("express");
const Vendor = require("../models/Vendor");
const Order = require("../models/Order");
const { distanceKm, calculateDeliveryFee } = require("../utils/geo");
const { getById, updateProduct } = require("../utils/productStore");

const router = express.Router();

router.post("/", async (req, res) => {
  const { vendorId, items, fulfillmentType, customerLocation, customerSessionId, customerName } = req.body;

  if (!vendorId || !items?.length) {
    return res.status(400).json({ message: "Vendor and items are required." });
  }

  if (!["delivery", "pickup"].includes(fulfillmentType)) {
    return res.status(400).json({ message: "Invalid fulfillment type." });
  }

  const vendor = await Vendor.findById(vendorId).lean();
  if (!vendor) {
    return res.status(404).json({ message: "Vendor not available." });
  }

  if (fulfillmentType === "delivery" && !vendor.deliveryEnabled) {
    return res.status(400).json({ message: "Vendor does not offer delivery." });
  }

  if (fulfillmentType === "pickup" && !vendor.pickupEnabled) {
    return res.status(400).json({ message: "Vendor does not offer pickup." });
  }

  const orderItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = getById(item.productId);
    if (!product) {
      return res.status(400).json({ message: "Invalid product in order." });
    }
    if (String(product.vendorId) !== String(vendor._id)) {
      return res.status(400).json({ message: "Product does not belong to this vendor." });
    }
    const quantity = Number(item.quantity || 1);
    if (product.stock < quantity) {
      return res.status(400).json({ message: `Insufficient stock for ${product.name}.` });
    }

    subtotal += product.price * quantity;
    orderItems.push({
      name: product.name,
      price: product.price,
      quantity
    });
  }

  let distance = 0;
  let deliveryFee = 0;
  if (fulfillmentType === "delivery") {
    if (!customerLocation || !customerLocation.lat || !customerLocation.lng) {
      return res.status(400).json({ message: "Customer location is required for delivery." });
    }
    const vendorLocation = vendor.location || { lat: 0, lng: 0 };
    distance = distanceKm(customerLocation, vendorLocation) || 0;
    if (distance > vendor.serviceRadiusKm) {
      return res.status(400).json({ message: "Customer is outside vendor radius." });
    }
    deliveryFee = calculateDeliveryFee(distance, vendor.deliveryFeePer500m);
  }

  const total = subtotal + deliveryFee;

  const order = await Order.create({
    customerSessionId,
    customerName: customerName || "Customer",
    vendor: vendor._id,
    items: orderItems,
    fulfillmentType,
    deliveryFee,
    total,
    distanceKm: distance,
    customerLocation
  });

  for (const item of items) {
    const current = getById(item.productId || "");
    if (current) {
      updateProduct(current.id, { stock: Number(current.stock) - Number(item.quantity || 0) });
    }
  }

  return res.status(201).json(order);
});

router.get("/my", async (req, res) => {
  const { sessionId } = req.query;
  const query = sessionId ? { customerSessionId: sessionId } : {};
  const orders = await Order.find(query)
    .populate("vendor", "shopName category")
    .sort({ createdAt: -1 })
    .lean();
  return res.json(orders);
});

router.get("/vendor", async (req, res) => {
  const { vendorId } = req.query;
  if (!vendorId) {
    return res.status(400).json({ message: "Vendor ID is required." });
  }

  const orders = await Order.find({ vendor: vendorId })
    .populate("customer", "name")
    .sort({ createdAt: -1 })
    .lean();
  return res.json(orders);
});

router.patch("/:id/status", async (req, res) => {
  const { status, vendorId } = req.body;
  const allowed = ["new", "packed", "ready", "pickup-ready", "out-for-delivery", "delivered", "picked-up"];
  if (!allowed.includes(status)) {
    return res.status(400).json({ message: "Invalid status." });
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ message: "Order not found." });
  }

  if (!vendorId || String(order.vendor) !== String(vendorId)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  order.status = status;
  await order.save();
  return res.json(order);
});

module.exports = router;
