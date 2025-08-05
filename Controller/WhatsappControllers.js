// import Whatsapp from "../Model/WhatsappModel.js";
// import WhatsappMessage from "../Model/WhatsappModel.js";
// import { ApiResponse } from "../Utils/ApiResponse.js";

// export const sendWhatsappMessage = async (req, res) => {
//   try {
//     const { sender, recipient, text, enquiryId } = req.body;
//     console.log(req.body)

//     if (!sender || !recipient || !text || !enquiryId) {
//       return res.status(400).json({ message: "All fields are required." });
//     }

//     const newMessage = new WhatsappMessage({
//       sender,
//       recipient,
//       text,
//       enquiryId,
//       type: "sent",
//     });

//     await newMessage.save();

//     console.log(`Saved WhatsApp message: ${text}`);

//     res.status(200).json({ message: "WhatsApp sent and saved successfully." });
//   } catch (error) {
//     console.error("Send WhatsApp error:", error);
//     res.status(500).json({ message: "Server error." });
//   }
// };

// // 🟠 Save WhatsApp Reply
// export const saveWhatsappReply = async (req, res) => {
//   try {
//     const { sender, recipient, text, enquiryId } = req.body;

//     const message = await WhatsappMessage.create({
//       sender,
//       recipient,
//       text,
//       type: "reply",
//       enquiryId: mongoose.Types.ObjectId(enquiryId),
//     });

//     res
//       .status(200)
//       .json(new ApiResponse(200, message, "Reply saved successfully"));
//   } catch (error) {
//     console.error("Save WhatsApp reply error:", error);
//     res.status(500).json({ message: "Server error" });
//   }
// };



// // Get all WhatsApp Message
// export const getAllWhatsapp= async (req, res) => {
//   try {
//     const templates = await Whatsapp.find().sort({ createdAt: -1 });
//     res.status(200).json(templates);
//   } catch (error) {
//     console.error("Fetch templates error:", error);
//     res.status(500).json({ message: "Server error." });
//   }
// };

// // Get a single WhatsApp Message by ID
// export const getWhatsappById = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const template = await Whatsapp.findById(id);

//     if (!template) {
//       return res.status(404).json({ message: "Template not found." });
//     }

//     res.status(200).json(template);
//   } catch (error) {
//     console.error("Fetch by ID error:", error);
//     res.status(500).json({ message: "Server error." });
//   }
// };

// // GET: /api/whatsapps/get-messages-by-enquiry/:id
// export const getWhatsappMessagesByEnquiryId = async (req, res) => {
//   try {
//     const messages = await WhatsappMessage.find({ enquiryId: req.params.id }).sort({ createdAt: -1 });
//     res.status(200).json(messages);
//   } catch (error) {
//     console.error("Error fetching WhatsApp messages by enquiryId:", error);
//     res.status(500).json({ message: "Server error." });
//   }
// };


// // 🧵 Get Full Thread
// export const getWhatsappThreadByEnquiryId = async (req, res) => {
//   try {
//     const enquiryId = req.params.id;

//     const messages = await WhatsappMessage.find({ enquiryId }).sort({ createdAt: 1 });

//     const formatted = messages.map((msg) => ({
//       type: msg.type, // "sent" or "reply"
//       sender: msg.sender,
//       recipient: msg.recipient,
//       text: msg.text,
//       createdAt: msg.createdAt,
//     }));

//     res.status(200).json({ status: "success", data: formatted });
//   } catch (error) {
//     console.error("Thread error:", error);
//     res.status(500).json({ message: "Server error." });
//   }
// };


import mongoose from "mongoose";
import Whatsapp from "../Model/WhatsappModel.js";
import WhatsappMessage from "../Model/WhatsappModel.js";
import { ApiResponse } from "../Utils/ApiResponse.js";

// ✅ Send WhatsApp Message (type: sent)
export const sendWhatsappMessage = async (req, res) => {
  try {
    const { sender, recipient, text, enquiryId } = req.body;

    if (!sender || !recipient || !text || !enquiryId) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const newMessage = new WhatsappMessage({
      sender,
      recipient,
      text,
      enquiryId,
      type: "sent",
    });

    const saved = await newMessage.save();

    res.status(200).json({
      status: "success",
      data: saved,
      message: "WhatsApp message sent and saved successfully.",
    });
  } catch (error) {
    console.error("Send WhatsApp error:", error);
    res.status(500).json({ message: "Server error." });
  }
};
export const saveWhatsappReply = async (req, res) => {
  try {
    const { sender, recipient, text, enquiryId } = req.body;

    const reply = new WhatsappMessage({
      sender,
      recipient,
      text,
      type: "reply",
      enquiryId: new mongoose.Types.ObjectId(enquiryId),
    });

    await reply.save();

    res.status(201).json({
      status: "success",
      message: "Reply saved successfully.",
      data: reply,
    });
  } catch (error) {
    console.error("Save WhatsApp reply error:", error);
    res.status(500).json({ message: "Server error." });
  }
};

// ✅ Get all templates/messages
export const getAllWhatsapp = async (req, res) => {
  try {
    const templates = await Whatsapp.find().sort({ createdAt: -1 });
    res.status(200).json(templates);
  } catch (error) {
    console.error("Fetch templates error:", error);
    res.status(500).json({ message: "Server error." });
  }
};

// ✅ Get WhatsApp template by ID
export const getWhatsappById = async (req, res) => {
  try {
    const { id } = req.params;
    const template = await Whatsapp.findById(id);

    if (!template) {
      return res.status(404).json({ message: "Template not found." });
    }

    res.status(200).json(template);
  } catch (error) {
    console.error("Fetch by ID error:", error);
    res.status(500).json({ message: "Server error." });
  }
};

// ✅ Get messages by Enquiry ID
export const getWhatsappMessagesByEnquiryId = async (req, res) => {
  try {
    const messages = await WhatsappMessage.find({
      enquiryId: req.params.id,
    }).sort({ createdAt: -1 });

    res.status(200).json(messages);
  } catch (error) {
    console.error("Error fetching WhatsApp messages by enquiryId:", error);
    res.status(500).json({ message: "Server error." });
  }
};


export const handleIncomingMessage = async (req, res) => {
  try {
    const entry = req.body.entry?.[0];
    const change = entry?.changes?.[0];
    const messageData = change?.value?.messages?.[0];

    if (!messageData) return res.sendStatus(200); // no message

    const text = messageData.text?.body;
    const sender = messageData.from; // phone number
    const recipient = change.value.metadata.phone_number_id;

    const newMsg = new WhatsappMessage({
      sender: `+${sender}`,
      recipient: `+${recipient}`,
      text: text,
      type: "reply",
      createdAt: new Date(),
    });

    await newMsg.save();

    res.sendStatus(200);
  } catch (err) {
    console.error("Webhook Error:", err);
    res.sendStatus(500);
  }
};





// ✅ Get full thread: sent + reply merged & sorted
export const getWhatsappThreadByEnquiryId = async (req, res) => {
  try {
    const { enquiryId } = req.params;

    const messages = await WhatsappMessage.find({ enquiryId }).sort({
      createdAt: 1,
    });

    const formatted = messages.map((msg) => ({
      type: msg.type, // "sent" or "reply"
      sender: msg.sender,
      recipient: msg.recipient,
      text: msg.text,
      createdAt: msg.createdAt,
    }));

    res.status(200).json({ status: "success", data: formatted });
  } catch (error) {
    console.error("Thread error:", error);
    res.status(500).json({ message: "Server error." });
  }
};
