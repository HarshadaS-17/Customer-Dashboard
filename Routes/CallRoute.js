// // 📁 Routes/CallRoutes.js
// import express from "express";
// import {
//   makeVoiceCall,
//   getCallsByEnquiryId,
// } from "../Controller/CallController.js";

// const router = express.Router();

// router.post("/voice-call", makeVoiceCall);

// router.get("/get-calls-by-enquiry/:enquiryId", getCallsByEnquiryId);
// export default router;



// routes/callRoutes.js
import express from 'express';
import {
  createCall,
  getCalls,
  getCallsByEnquiryId,
} from "../Controller/CallController.js";

const router = express.Router();

router.post('/add-call', createCall);
router.get('/get-calls', getCalls);
router.get("/get-calls-by-enquiry/:enquiryId", getCallsByEnquiryId);

export default router;
