import mongoose from "mongoose";
import Email from "../Model/Inquiry.js";
import Reply from "../Model/ReplyModel.js"
import { ApiError } from "../Utils/ApiError.js";
import { ApiResponse } from "../Utils/ApiResponse.js";
import sendEmailUtil from "../Utils/nodemailerUtil.js";

// 📨 Send Email
const sendEmail = async (req, res) => {
  try {
    const { to, subject, body, department, enquiryId } = req.body;
    console.log("🟡 Request Body:", req.body);

    // Validate fields
    if (!to || !subject || !body || !department) {
      return res.status(400).json({
        success: false,
        message: "All fields (to, subject, body, department) are required",
      });
    }

    // Validate enquiryId only if present
    if (enquiryId && !mongoose.Types.ObjectId.isValid(enquiryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiryId format",
      });
    }

    // 📤 Send email
    const { messageId } = await sendEmailUtil(to, subject, body, department);

    // 💾 Save to DB
    const emailPayload = {
      email: to,
      subject,
      body,
      department,
      messageId, // ✅ Save messageId
    };

    if (enquiryId) {
      emailPayload.enquiryId = enquiryId;
    }

    const emailRecord = await Email.create(emailPayload);

    return res
      .status(200)
      .json(
        new ApiResponse(200, emailRecord, "Email sent and saved successfully")
      );
  } catch (error) {
    console.error("❌ Email Send Error:", error);
    return res
      .status(400)
      .json(
        new ApiResponse(
          400,
          null,
          error.message || "Something went wrong while sending email"
        )
      );
  }
};

// 📥 Get All Emails
const getEmails = async (req, res) => {
  try {
    const emails = await Email.find().sort({ createdAt: -1 });
    return res
      .status(200)
      .json(new ApiResponse(200, emails, "All emails fetched successfully"));
  } catch (error) {
    return res
      .status(500)
      .json(new ApiResponse(500, null, "Failed to fetch emails"));
  }
};

// 🔍 Get Email By ID
const getEmailById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json(new ApiResponse(400, null, "Invalid email ID"));
    }

    const email = await Email.findById(id);

    if (!email) {
      return res
        .status(404)
        .json(new ApiResponse(404, null, "Email not found"));
    }

    return res
      .status(200)
      .json(new ApiResponse(200, email, "Email fetched successfully"));
  } catch (error) {
    return res
      .status(500)
      .json(new ApiResponse(500, null, "Failed to fetch email"));
  }
};

// 🔍 Get Emails by Enquiry ID
const getEmailMessagesByEnquiryId = async (req, res) => {
  try {
    const enquiryId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(enquiryId)) {
      return res.status(400).json({ message: "Invalid enquiryId format" });
    }

    const emails = await Email.find({ enquiryId }).sort({ createdAt: -1 });
    res.status(200).json(emails);
  } catch (error) {
    console.error("Error fetching emails by enquiryId:", error);
    res.status(500).json({ message: "Server error." });
  }
};

const getEmailThreadByEnquiryId = async (req, res) => {
  const { enquiryId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(enquiryId)) {
    return res.status(400).json({ message: "Invalid enquiryId format" });
  }

  try {
    const sentEmails = await Email.find({ enquiryId })
      .sort({ createdAt: 1 })
      .lean();
    const replies = await Reply.find({ enquiryId })
      .sort({ createdAt: 1 })
      .lean();

    // Format and tag each entry
    const formattedEmails = sentEmails.map((email) => ({
      type: "sent",
      from: "System",
      to: email.email,
      subject: email.subject,
      body: email.body,
      createdAt: email.createdAt,
    }));

    const formattedReplies = replies.map((reply) => ({
      type: "reply",
      from: reply.from,
      subject: reply.subject,
      body: reply.body,
      createdAt: reply.createdAt,
    }));

    // Merge and sort the full conversation
    const conversation = [...formattedEmails, ...formattedReplies].sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          enquiryId,
          conversation, // 👈 This is the combined and sorted thread
        },
        "Thread fetched successfully"
      )
    );
  } catch (error) {
    console.error("❌ Error fetching thread:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export {
  sendEmail,
  getEmails,
  getEmailById,
  getEmailMessagesByEnquiryId,
  getEmailThreadByEnquiryId,
};
