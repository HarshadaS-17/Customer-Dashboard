import mongoose from "mongoose";

const bankDocumentSelectionSchema = new mongoose.Schema(
  {
    bankId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bank",
      required: true
    },
    documentMasterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document", // master document (loanType + employmentType)
      required: true
    },
    selectedDocuments: [
      {
        name: { type: String, required: true },
        category: { type: String, required: true },
        // isActive: { type: Boolean, default: true },
      }
    ]
  },
  { timestamps: true }
);

const BankDocumentModel = mongoose.model("BankDocumentModel", bankDocumentSelectionSchema);
export default BankDocumentModel;
