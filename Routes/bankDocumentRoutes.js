import express from "express";
import {
  saveDocumentSelections,
  getBankDocumentsByBankId,
//   getAllBankDocumentSelections,
//   deleteBankDocumentSelection
//  getBanksByUserTypeAndLoanType
getAllBankDocumentSelections,
// getDocumentSelections
getSavedDocumentSelections
} from "../Controller/bankDocumentController.js";

const router = express.Router();

// ✅ Save or update document selections for a bank
router.post("/save", saveDocumentSelections);

// ✅ Get document selections for a specific bank (used in your case)
router.get("/by-bank/:bankId", getBankDocumentsByBankId);

// 🆕 Optional: Get all bank document selections
// router.get("/all", getAllBankDocumentSelections);

// 🗑️ Optional: Delete a selection (by _id)
// router.delete("/delete/:id", deleteBankDocumentSelection);

// router.get('/eligible-banks', getBanksByUserTypeAndLoanType);
router.get("/all", getAllBankDocumentSelections);
// router.get("/:bankId/:documentMasterId", getDocumentSelections);
router.get("/get", getSavedDocumentSelections);


export default router;
