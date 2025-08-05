import mongoose from "mongoose";

const bankDigitalProcessSchema = new mongoose.Schema({
  bank: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Bank",
    required: true,
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  isDigitalProcess: {
    type: Boolean,
    default: false,
  },
  link: {
    type: String,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update updatedAt before saving
bankDigitalProcessSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

const BankDigitalProcess = mongoose.model("BankDigitalProcess", bankDigitalProcessSchema);

export default BankDigitalProcess;
