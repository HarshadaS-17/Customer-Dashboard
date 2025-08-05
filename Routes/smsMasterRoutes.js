import express from "express";
import {
  createSMSTemplate,
  getAllSMSTemplates,
  updateSMSTemplate,
  deleteSMSTemplate,
} from "../Controller/smsMasterController.js";

const router = express.Router();

// POST: Create new SMS template
router.post("/add-template", createSMSTemplate);

// GET: Get all SMS templates
router.get("/get-templates", getAllSMSTemplates);

// PUT: Update SMS template by ID
router.put("/update-template/:id", updateSMSTemplate);

// DELETE: Delete SMS template by ID
router.delete("/delete-template/:id", deleteSMSTemplate);

export default router;
