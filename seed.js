const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/User");
const Vendor = require("./models/Vendor");
const Product = require("./models/Product");
const Review = require("./models/Review");
const Order = require("./models/Order");

dotenv.config();

const seed = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany(),
    Vendor.deleteMany(),
    Product.deleteMany(),
    Review.deleteMany(),
    Order.deleteMany()
  ]);

  const adminPassword = await bcrypt.hash("Admin123!", 10);
  const vendorPassword = await bcrypt.hash("Vendor123!", 10);
  const customerPassword = await bcrypt.hash("Customer123!", 10);

  const admin = await User.create({
    name: "GeoVend Admin",
    email: "admin@geovend.com",
    password: adminPassword,
    role: "admin"
  });

  const vendorUser = await User.create({
    name: "Meera Patel",
    email: "vendor@geovend.com",
    password: vendorPassword,
    role: "vendor"
  });

  const customer = await User.create({
    name: "Ravi Singh",
    email: "customer@geovend.com",
    password: customerPassword,
    role: "customer"
  });

  const vendor = await Vendor.create({
    user: vendorUser._id,
    shopName: "Green Basket",
    category: "Grocery",
    location: {
      address: "Koramangala, Bengaluru",
      lat: 12.9346,
      lng: 77.6194
    },
    contactNumber: "+91 98765 43210",
    description: "Fresh produce and daily essentials.",
    openingHours: "8 AM - 9 PM",
    approved: true,
    profileViews: 18,
    serviceRadiusKm: 4,
    deliveryEnabled: true,
    pickupEnabled: true,
    deliveryFeePer500m: 12
  });

  await Product.create([
    {
      vendor: vendor._id,
      name: "Fresh Produce Box",
      category: "Grocery",
      price: 249,
      stock: 12,
      description: "Seasonal fruits and vegetables mix.",
      imageUrl: ""
    },
    {
      vendor: vendor._id,
      name: "Organic Spices Pack",
      category: "Grocery",
      price: 199,
      stock: 8,
      description: "Handpicked spices for daily cooking.",
      imageUrl: ""
    }
  ]);

  await Review.create({
    user: customer._id,
    vendor: vendor._id,
    rating: 5,
    comment: "Great quality and fast service."
  });

  console.log("Seed complete:");
  console.log("Admin: admin@geovend.com / Admin123!");
  console.log("Vendor: vendor@geovend.com / Vendor123!");
  console.log("Customer: customer@geovend.com / Customer123!");
};

seed()
  .then(() => process.exit())
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
