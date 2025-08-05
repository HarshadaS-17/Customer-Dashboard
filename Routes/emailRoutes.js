import { Router } from "express";
import {
  sendEmail,
  getEmails,
  getEmailById,
  getEmailMessagesByEnquiryId,
  getEmailThreadByEnquiryId,
} from "../Controller/emailController.js";

const router = Router();

router.route("/send-email").post(sendEmail);

router.get("/list-emails", getEmails);
router.get("/email/:id", getEmailById);

router.get("/get-messages-by-enquiry/:id", getEmailMessagesByEnquiryId);
router.get("/email-thread/:enquiryId", getEmailThreadByEnquiryId);

export default router;

