import express from "express";
import {
  createDocument,
  getAllDocuments,
  getDocumentById,
  updateDocument,
  deleteDocument,
} from "../Controller/DocumentController.js";

const router = express.Router();

router.post("/add-document", createDocument);
router.get("/get-documents", getAllDocuments);
router.get("/document/:id", getDocumentById);
router.put("/update-document/:id", updateDocument);
router.delete("/delete-document/:id", deleteDocument);

export default router;
