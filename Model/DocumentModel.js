import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    productType: {
      type: String,
      required: true,
    },
    employmentType: {
      type: String,
      required: true,
    },
    documents: [
      {
        name: { type: String, required: true },
        category: { type: String, required: true },
      },
    ],
  },
  { timestamps: true }
);

const Document = mongoose.model("Document", documentSchema);
export default Document;
