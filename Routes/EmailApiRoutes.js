// routes/emailApiRoutes.js
import express from "express";
import {
  createEmailConfig,
  getAllConfigs,
  getConfigById,
  updateEmailConfig,
  deleteEmailConfig,
} from "../Controller/EmailApiController.js";

const router = express.Router();

router.post("/add-email-configs", createEmailConfig);
router.get("/get-all-email-configs", getAllConfigs);
router.get("/get-email-configs/:id", getConfigById);
router.put("/update-email-configs/:id", updateEmailConfig);
router.delete("/delete-email-configs/:id", deleteEmailConfig);

export default router;
