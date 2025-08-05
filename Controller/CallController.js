// import mongoose from "mongoose";
// import VoiceCall from "../Model/CallModel.js";
// import { makeVoiceCallViaTwilio } from "../Utils/smsSender.js";

// export const makeVoiceCall = async (req, res) => {
//     console.log(req.body)
//   try {
//     const { to, enquiryId } = req.body;

//     // Validate inputs
//     if (!to) {
//       return res
//         .status(400)
//         .json({ success: false, message: "Missing 'to'number." });
//     }

//     // Trigger the Twilio voice call
//     const callResult = await makeVoiceCallViaTwilio(to);

//     // Save call info to the database
//     const newCall = new VoiceCall({
//       to,
//       enquiryId: enquiryId || null,
//       callType: "outgoing", // ✅ Add this
//     });

//     await newCall.save();

//     return res.status(200).json({
//       success: true,
//       message: "Voice call initiated successfully.",
//       callSid: callResult.sid,
//     });
//   } catch (error) {
//     console.error("❌ Voice Call Error:", error.message);
//     return res.status(500).json({ success: false, message: error.message });
//   }
// };


// // 📥 Get all voice calls for a specific enquiry
// export const getCallsByEnquiryId = async (req, res) => {
//   try {
//     const { enquiryId } = req.params;

//     if (!enquiryId) {
//       return res.status(400).json({
//         success: false,
//         message: "Enquiry ID is required.",
//       });
//     }

//     const calls = await VoiceCall.find({ enquiryId }).sort({ createdAt: -1 });

//     return res.status(200).json(calls);
//   } catch (error) {
//     console.error("❌ Get Calls Error:", error.message);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to fetch call history",
//     });
//   }
// };

import Call from "../Model/CallModel.js";

// 📥 Create a new voice call
export const createCall = async (req, res) => {
  try {
    const { to, duration, enquiryId, callType } = req.body;

    const newCall = new Call({
      to,
      duration,
      enquiryId: enquiryId || null,
      callType: callType || "outgoing",
    });

    await newCall.save();
    res.status(201).json(newCall);
  } catch (error) {
    res.status(500).json({
      message: "Failed to create call",
      error: error.message,
    });
  }
};

// 📤 Get all voice calls
export const getCalls = async (req, res) => {
  try {
    const calls = await Call.find()
      .populate("enquiryId", "clientName mobileNumber status")
      .sort({ createdAt: -1 });

    res.status(200).json(calls);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch calls",
      error: error.message,
    });
  }
};

// 📥 Get all voice calls for a specific enquiry
export const getCallsByEnquiryId = async (req, res) => {
  try {
    const { enquiryId } = req.params;

    if (!enquiryId) {
      return res.status(400).json({
        success: false,
        message: "Enquiry ID is required.",
      });
    }

    const calls = await Call.find({ enquiryId }).sort({ createdAt: -1 });

    return res.status(200).json(calls);
  } catch (error) {
    console.error("❌ Get Calls Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch call history",
    });
  }
};
