// import express from "express";
// import {
//   sendWhatsappMessage,
//   getWhatsappById,
//   getAllWhatsapp,
//   saveWhatsappReply,
//   getWhatsappMessagesByEnquiryId,
//   getWhatsappThreadByEnquiryId,
// } from "../Controller/WhatsappControllers.js";

// const router = express.Router();


// // 👇 Add this
// router.post("/send-whatsapp", sendWhatsappMessage);
// router.get("/get-all-messages", getAllWhatsapp);
// router.get("/get-message/:id", getWhatsappById);
// router.post("/reply", saveWhatsappReply);

// // GET - WhatsApp messages by Enquiry ID
// router.get("/get-messages-by-enquiry/:id", getWhatsappMessagesByEnquiryId);
// router.get("/thread/:enquiryId", getWhatsappThreadByEnquiryId);




// export default router;


import express from "express";
import {
  sendWhatsappMessage,
  getWhatsappById,
  getAllWhatsapp,
  saveWhatsappReply,
  getWhatsappMessagesByEnquiryId,
  getWhatsappThreadByEnquiryId,
  handleIncomingMessage,
} from "../Controller/WhatsappControllers.js";

const router = express.Router();

// Send and Reply
router.post("/send-whatsapp", sendWhatsappMessage);
router.post("/reply", saveWhatsappReply);

// Get All Templates
router.get("/get-all-messages", getAllWhatsapp);

// Get Single Template by ID
router.get("/get-message/:id", getWhatsappById);

// Get messages by enquiryId
router.get("/get-messages-by-enquiry/:id", getWhatsappMessagesByEnquiryId);

// Get merged thread (sent + reply)
router.get("/thread/:enquiryId", getWhatsappThreadByEnquiryId);

router.post("/webhook", handleIncomingMessage); // <- This will receive WhatsApp's messages

export default router;
