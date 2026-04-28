const express = require("express");
const auth = require("../middleware/auth");
const User = require("../models/User");
const Vendor = require("../models/Vendor");
const Product = require("../models/Product");
const Review = require("../models/Review");
const Order = require("../models/Order");

const router = express.Router();

router.use(auth(["admin"]));

router.get("/stats", async (req, res) => {
  const [totalVendors, totalCustomers, totalProducts, activeVendors, totalOrders] = await Promise.all([
    Vendor.countDocuments(),
    User.countDocuments({ role: "customer" }),
    Product.countDocuments(),
    Vendor.countDocuments({ approved: true }),
    Order.countDocuments()
  ]);

  return res.json({ totalVendors, totalCustomers, totalProducts, activeVendors, totalOrders });
});

router.get("/vendors", async (req, res) => {
  const vendors = await Vendor.find().populate("user", "name email").lean();
  return res.json(vendors);
});

router.patch("/vendors/:id/approve", async (req, res) => {
  const vendor = await Vendor.findById(req.params.id);
  if (!vendor) {
    return res.status(404).json({ message: "Vendor not found." });
  }

  vendor.approved = Boolean(req.body.approved);
  await vendor.save();
  return res.json(vendor);
});

router.delete("/vendors/:id", async (req, res) => {
  const vendor = await Vendor.findById(req.params.id);
  if (!vendor) {
    return res.status(404).json({ message: "Vendor not found." });
  }

  await Product.deleteMany({ vendor: vendor._id });
  await Review.deleteMany({ vendor: vendor._id });
  await Order.deleteMany({ vendor: vendor._id });
  await vendor.deleteOne();

  return res.json({ status: "removed" });
});

router.get("/users", async (req, res) => {
  const users = await User.find().select("-password").lean();
  return res.json(users);
});

router.get("/products", async (req, res) => {
  const products = await Product.find().populate("vendor", "shopName category").lean();
  return res.json(products);
});

router.get("/orders", async (req, res) => {
  const orders = await Order.find()
    .populate("vendor", "shopName")
    .populate("customer", "name")
    .sort({ createdAt: -1 })
    .lean();
  return res.json(orders);
});

router.get("/reviews", async (req, res) => {
  const reviews = await Review.find()
    .populate("user", "name")
    .populate("vendor", "shopName")
    .lean();
  return res.json(reviews);
});

router.delete("/reviews/:id", async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    return res.status(404).json({ message: "Review not found." });
  }

  await review.deleteOne();
  return res.json({ status: "removed" });
});

module.exports = router;
