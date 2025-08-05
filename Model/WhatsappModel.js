import mongoose from "mongoose";

const { Schema } = mongoose;

const whatsappMessageSchema = new Schema(
  {
    sender: String, // Number of sender
    recipient: String, // Mobile number
    text: String, // Final message text sent
    type: {
      type: String,
      enum: ["sent", "reply"],
      default: "sent",
    },
    enquiryId: {
      type: Schema.Types.ObjectId,
      ref: "EnquiryList", // Make sure this matches your enquiry model name
    },
  },
  { timestamps: true }
);

const WhatsappMessage = mongoose.model(
  "WhatsappMessage",
  whatsappMessageSchema
);

export default WhatsappMessage;
