// routes/bankDigitalRoutes.js

import express from "express";
import { upsertDigitalInfo,addDigitalInfo,editDigitalInfo,fetchDigitalInfo } from "../Controller/bankProductDigitalController.js";

const router = express.Router();

// Add
router.post("/bank/:bankId/product/:productId/add", addDigitalInfo);

// Edit
router.put("/bank/:bankId/product/:productId/edit", editDigitalInfo);

// Upsert
router.patch("/bank/:bankId/product/:productId/digital-info", upsertDigitalInfo);
router.get("/bank/:bankId/product/:productId/digital-info-fetch", fetchDigitalInfo);
export default router;
