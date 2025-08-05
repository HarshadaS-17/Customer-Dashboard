import express from "express";
import {
  uploadUserBankDocument,
//   getUserDocumentsByBank,
  deleteUserDocument,
  fetchUserBankDocuments
} from "../../Controller/userDocuments/userBankDocumentController.js";
import upload from "../../Middleware/multerMiddle.js";
const router = express.Router();

router.post("/upload", upload.single("documentFile"), uploadUserBankDocument);
// router.get("/:userId/:bankId", getUserDocumentsByBank);
router.delete("/:documentId", deleteUserDocument);
router.get("/fetch-documents/:userId", fetchUserBankDocuments);
export default router;
