const mongoose = require("mongoose");

const InquirySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  name: { type: String, trim: true },
  message: { type: String, trim: true },
  createdAt: { type: Date, default: Date.now }
});

const VendorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    shopName: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    location: {
      address: { type: String, trim: true },
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 }
    },
    contactNumber: { type: String, trim: true },
    description: { type: String, trim: true },
    openingHours: { type: String, trim: true },
    approved: { type: Boolean, default: false },
    profileViews: { type: Number, default: 0 },
    serviceRadiusKm: { type: Number, default: 3 },
    deliveryEnabled: { type: Boolean, default: true },
    pickupEnabled: { type: Boolean, default: true },
    deliveryFeePer500m: { type: Number, default: 10 },
    inquiries: [InquirySchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Vendor", VendorSchema);
