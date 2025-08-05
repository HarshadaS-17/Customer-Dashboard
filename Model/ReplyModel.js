import mongoose from "mongoose";

const replySchema = new mongoose.Schema(
  {
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true,
    },
    enquiryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EnquiryList", // 👈 this links reply to original email
    },
    subject: String,
    from: String,
    date: Date,
    body: String,
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Reply", replySchema);
