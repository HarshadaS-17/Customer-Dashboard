import mongoose from "mongoose";
import SMS from "../Model/smsModel.js";
import { sendSMSViaTwilio } from "../Utils/smsSender.js";

// 📨 Send SMS
export const sendSMS = async (req, res) => {
  const { recipient, subject, body, department, enquiryId } = req.body;

  console.log("🟡 Request Body:", req.body);

  if (!recipient || !subject || !body) {
    return res.status(400).json({
      message: "Recipient, subject, and body are required.",
    });
  }

  try {
    // 1. Send the SMS via Twilio
    // await sendSMSViaTwilio(recipient, subject, body);
     await sendSMSViaTwilio(recipient, `${subject}: ${body}`);
    // 2. Save SMS log to DB
    const sms = await SMS.create({
      recipient,
      subject,
      body,
      department,
      enquiryId, 
    });

    res.status(200).json({ success: true, data: sms });
  } catch (error) {
    console.error("SMS sending failed:", error.message);

    // Save failed SMS (optional but good for logs)
    await SMS.create({
      recipient,
      subject: subject || "Unknown",
      body,
      enquiryId: enquiryId || null,
    });

    res.status(500).json({
      success: false,
      message: "Failed to send SMS",
      error: error.message,
    });
  }
};


// 🔍 Get SMS Messages by Enquiry ID
export const getSMSMessagesByEnquiryId = async (req, res) => {
  try {
    const { id: enquiryId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(enquiryId)) {
      return res.status(400).json({ message: "Invalid enquiryId format" });
    }

    const messages = await SMS.find({ enquiryId }).sort({ createdAt: -1 });

    res.status(200).json(messages);
  } catch (error) {
    console.error("Error fetching SMS messages by enquiryId:", error);
    res.status(500).json({ message: "Server error." });
  }
};
