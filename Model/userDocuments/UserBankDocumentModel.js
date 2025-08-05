import mongoose from "mongoose";

const userBankDocumentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LoanApplication",
      required: true
    },
    bankId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bank",
      required: true
    },
    documentMasterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BankDocumentModel", // loanType + employmentType
      required: true
    },
    selectedDocumentName: {
      type: String, // e.g., Aadhaar Card, Salary Slip
      required: true
    },
    documentCategory: {
      type: String, // e.g., KYC, Income Proof
      required: true
    },
    fileUrl: {
      type: String, // URL or path to the uploaded file (S3/local)
      required: true
    },
    fileType: {
      type: String, // "image/png", "application/pdf", etc.
      required: false
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

const UserBankDocumentModel = mongoose.model("UserBankDocument", userBankDocumentSchema);
export default UserBankDocumentModel;
