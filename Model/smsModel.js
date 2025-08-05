import { Schema, model } from "mongoose";

const smsSchema = new Schema(
  {
    recipient: {
      type: String,
      required: true,
    },
    subject: { type: String, required: true },
    body: {
      type: String,
      required: true,
    },
    enquiryId: {
      type: Schema.Types.ObjectId,
      ref: "EnquiryList", // Yeh model ka naam hai jise aap refer kar rahe ho
    },
  },
  { timestamps: true }
);

const SMS = model("SMS", smsSchema);
export default SMS;
