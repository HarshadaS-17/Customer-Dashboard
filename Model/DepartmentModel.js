import mongoose from "mongoose";

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true, // 🔁 timestamps को यहां object में होना चाहिए
  }
);

const Department = mongoose.model("Department", departmentSchema);

export default Department;
