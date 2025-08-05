import express from "express";
import {
  createSmsApi,
  getAllSmsApis,
  getSmsApiById, 
  updateSmsApi,
  deleteSmsApi,
} from "../Controller/SmsApiController.js";

const router = express.Router();

router.post("/add-api", createSmsApi);
router.get("/get-apis", getAllSmsApis);
router.get("/get-api/:id", getSmsApiById); 
router.put("/update-api/:id", updateSmsApi);
router.delete("/delete-api/:id", deleteSmsApi);

export default router;
