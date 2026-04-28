const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const { addProduct, updateProduct, removeProduct, getById, listByVendor } = require("../utils/productStore");

const router = express.Router();

const uploadDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ storage });

router.get("/vendor/:vendorId", async (req, res) => {
  return res.json(listByVendor(req.params.vendorId));
});

router.post("/", upload.single("image"), async (req, res) => {
  const { vendorId, name, category, price, stock, description, imageUrl } = req.body;
  if (!name || !price) {
    return res.status(400).json({ message: "Name and price are required." });
  }
  if (!vendorId) {
    return res.status(400).json({ message: "Vendor ID is required." });
  }

  const product = addProduct({
    vendorId,
    name,
    category,
    price,
    stock,
    description,
    imageUrl: req.file ? `/uploads/${req.file.filename}` : imageUrl || ""
  });

  return res.status(201).json(product);
});

router.put("/:id", upload.single("image"), async (req, res) => {
  const { vendorId, name, category, price, stock, description, imageUrl } = req.body;
  const product = getById(req.params.id);
  if (!product) {
    return res.status(404).json({ message: "Product not found." });
  }

  if (!vendorId || product.vendorId !== vendorId) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const updated = updateProduct(req.params.id, {
    name,
    category,
    price,
    stock,
    description,
    imageUrl: req.file ? `/uploads/${req.file.filename}` : imageUrl
  });

  return res.json(updated);
});

router.delete("/:id", async (req, res) => {
  const { vendorId } = req.body;
  const product = getById(req.params.id);
  if (!product) {
    return res.status(404).json({ message: "Product not found." });
  }
  if (!vendorId || product.vendorId !== vendorId) {
    return res.status(403).json({ message: "Forbidden" });
  }

  removeProduct(req.params.id);
  return res.json({ status: "deleted" });
});

module.exports = router;
