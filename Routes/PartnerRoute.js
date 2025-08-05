// routes/partnerRoutes.js
import express from "express";
import {
  getAllPartners,
  getPartnerById,
  createPartner,
  updatePartner,
  deletePartner,
  changePartnerPassword,
  loginPartner
} from "../Controller/PartnerController.js";

const router = express.Router();

router.get("/get-all-partners", getAllPartners);
router.get("/get-partner/:id", getPartnerById);
router.post("/add-partner", createPartner);
router.put("/update-partner/:id", updatePartner);
router.delete("/delete-partner/:id", deletePartner);
router.post("/reset-password/:partnerId", changePartnerPassword);
router.post("/login", loginPartner);

export default router;
