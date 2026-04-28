const express = require("express");
const Review = require("../models/Review");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/", async (req, res) => {
  const { vendorId } = req.query;
  if (!vendorId) {
    return res.status(400).json({ message: "vendorId is required." });
  }

  const reviews = await Review.find({ vendor: vendorId })
    .populate("user", "name")
    .sort({ createdAt: -1 })
    .lean();

  return res.json(reviews);
});

router.post("/", auth(["customer"]), async (req, res) => {
  const { vendorId, rating, comment } = req.body;
  if (!vendorId || !rating) {
    return res.status(400).json({ message: "Vendor and rating are required." });
  }

  const review = await Review.create({
    user: req.user.id,
    vendor: vendorId,
    rating,
    comment
  });

  return res.status(201).json(review);
});

module.exports = router;
