// models/Partner.js
import mongoose from "mongoose";

const partnerSchema = new mongoose.Schema({
  name: { type: String, required: true }, // firmName
  email: { type: String, required: true }, // firmEmail
  phone: { type: String, required: true }, // firmPhone
  address: { type: String },
  password: { type: String, required: true },

  contactPerson: { type: String },
  contactPersonEmail: { type: String },
  contactPersonPhone: { type: String },

  pan: { type: String, required: true },
  gst: { type: String },

  status: {
    type: String,
    enum: ["active", "inactive", "pending"],
    default: "active",
  },

  type: {
    type: String,
    enum: ["basic", "standard", "premium"],
    default: "basic",
  },

  permissions: {
    type: [String],
    default: ["read"],
  },

  revenue: { type: String, default: "₹0" },
  totalProjects: { type: Number, default: 0 },
  joinDate: { type: Date, default: Date.now },
  lastActivity: { type: Date, default: Date.now },
});

const Partner = mongoose.model("Partner", partnerSchema);
export default Partner;
