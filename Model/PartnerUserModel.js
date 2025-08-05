import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String },
    role: {
      type: String,
      enum: ["admin", "manager", "user"],
      default: "user",
    },
    status: {
      type: String,
      enum: ["active", "inactive", "pending"],
      default: "active",
    },
    password: { type: String, required: true },
    permissions: [{ type: String }],
    lastLogin: { type: Date },
    lastActivity: { type: Date },
  },
  { timestamps: true }
);

const User = mongoose.model("PartnerUser", userSchema);
export default User;
