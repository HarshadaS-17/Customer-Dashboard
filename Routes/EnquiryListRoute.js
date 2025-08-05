import express from "express";
import {
  createEnquiry,
  getAllEnquiries,
  getEnquiryById,
  updateEnquiry,
  deleteEnquiry,
  updateAllocation,
  transferEnq,
  importEnquiries
} from "../Controller/EnquiryListController.js";

import enqueryExcelUpload from "../Utils/multer/enqueryExcelUpload.js";

const router = express.Router();

// Create a new enquiry
router.post("/add-enquiries", createEnquiry);

// Get all enquiries
router.get("/get-enquiries", getAllEnquiries);

// Get a specific enquiry by ID
router.get("/enquiries/:id", getEnquiryById);

// Update an enquiry by ID
router.put("/update-enquiries/:id", updateEnquiry);

// Delete an enquiry by ID
router.delete("/delete-enquiries/:id", deleteEnquiry);

// Update allocation
router.patch("/allocatedto", updateAllocation);

// Transfer enquiry
router.post("/transfer/:enquiryId", transferEnq);

// ✅ Import enquiries from CSV
router.post("/importEnquiries", enqueryExcelUpload.single("file"), importEnquiries);

// router.post("/importEnquiries", (req, res, next) => {
//   console.log("Incoming fields:", req.body);
//   next();
// }, upload.single("file"), importEnquiries);

export default router;
