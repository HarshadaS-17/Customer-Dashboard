import express from "express";
import {
  sendSMS,
  getSMSMessagesByEnquiryId,
} from "../Controller/smsController.js";

const router = express.Router();

router.post("/send-sms", sendSMS);
router.get("/get-sms-by-enquiry/:id", getSMSMessagesByEnquiryId);

export default router;
