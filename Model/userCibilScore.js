import mongoose from "mongoose";

const cibilScoreSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  cibilScore: {
    type: Number,
    required: true,
    
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

cibilScoreSchema.index({ userId: 1 }, { unique: true });

export default mongoose.model("CibilScore", cibilScoreSchema);
