const express = require("express");
const Vendor = require("../models/Vendor");
const { listByVendor } = require("../utils/productStore");
const { distanceKm } = require("../utils/geo");

const router = express.Router();

router.get("/", async (req, res) => {
  const { category, search, lat, lng } = req.query;
  const query = { approved: true };

  if (category && category !== "all") {
    query.category = category;
  }

  if (search) {
    const regex = new RegExp(search, "i");
    query.$or = [{ shopName: regex }, { description: regex }];
  }

  const vendors = await Vendor.find(query).lean();
  const customerLocation = lat && lng ? { lat: Number(lat), lng: Number(lng) } : null;

  const results = vendors
    .map((vendor) => {
      const distance = customerLocation ? distanceKm(customerLocation, vendor.location) : null;
      return { ...vendor, distanceKm: distance };
    })
    .filter((vendor) => {
      if (!customerLocation || vendor.distanceKm === null) return true;
      return vendor.distanceKm <= (vendor.serviceRadiusKm || 0);
    });

  return res.json(results);
});

router.post("/", async (req, res) => {
  const {
    shopName,
    category,
    location,
    contactNumber,
    description,
    openingHours,
    serviceRadiusKm,
    deliveryEnabled,
    pickupEnabled,
    deliveryFeePer500m
  } = req.body;

  if (!shopName || !category) {
    return res.status(400).json({ message: "Shop name and category are required." });
  }

  const vendor = new Vendor({
    shopName,
    category,
    location,
    contactNumber,
    description,
    openingHours,
    serviceRadiusKm: Number(serviceRadiusKm || 3),
    deliveryEnabled: deliveryEnabled !== false,
    pickupEnabled: pickupEnabled !== false,
    deliveryFeePer500m: Number(deliveryFeePer500m || 10),
    approved: true
  });

  await vendor.save();
  return res.json(vendor);
});

router.put("/:id", async (req, res) => {
  const vendor = await Vendor.findById(req.params.id);
  if (!vendor) {
    return res.status(404).json({ message: "Vendor not found." });
  }

  const {
    shopName,
    category,
    location,
    contactNumber,
    description,
    openingHours,
    serviceRadiusKm,
    deliveryEnabled,
    pickupEnabled,
    deliveryFeePer500m
  } = req.body;

  if (shopName) vendor.shopName = shopName;
  if (category) vendor.category = category;
  if (location) vendor.location = location;
  if (contactNumber) vendor.contactNumber = contactNumber;
  if (description) vendor.description = description;
  if (openingHours) vendor.openingHours = openingHours;
  if (serviceRadiusKm !== undefined) vendor.serviceRadiusKm = Number(serviceRadiusKm);
  if (deliveryEnabled !== undefined) vendor.deliveryEnabled = Boolean(deliveryEnabled);
  if (pickupEnabled !== undefined) vendor.pickupEnabled = Boolean(pickupEnabled);
  if (deliveryFeePer500m !== undefined) vendor.deliveryFeePer500m = Number(deliveryFeePer500m);

  await vendor.save();
  return res.json(vendor);
});

router.get("/:id", async (req, res) => {
  const vendor = await Vendor.findById(req.params.id).lean();
  if (!vendor) {
    return res.status(404).json({ message: "Vendor not found." });
  }
  return res.json(vendor);
});

router.post("/:id/view", async (req, res) => {
  await Vendor.findByIdAndUpdate(req.params.id, { $inc: { profileViews: 1 } });
  return res.json({ status: "ok" });
});

router.get("/:id/products", async (req, res) => {
  return res.json(listByVendor(req.params.id));
});

router.post("/:id/inquiries", async (req, res) => {
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ message: "Message is required." });
  }

  const vendor = await Vendor.findById(req.params.id);
  if (!vendor) {
    return res.status(404).json({ message: "Vendor not found." });
  }

  vendor.inquiries.unshift({
    name: req.body.name || "Customer",
    message
  });

  await vendor.save();
  return res.status(201).json({ status: "sent" });
});

router.get("/:id/inquiries", async (req, res) => {
  const vendor = await Vendor.findById(req.params.id).lean();
  if (!vendor) {
    return res.status(404).json({ message: "Vendor not found." });
  }

  return res.json(vendor.inquiries || []);
});

module.exports = router;
