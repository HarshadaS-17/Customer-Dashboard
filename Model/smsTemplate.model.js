import mongoose from "mongoose";

const smsTemplateSchema = new mongoose.Schema(
  {
    templateName: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ["Presales", "Sales", "Post Sales", "Other"],
      default: "Other",
    },
    body: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const SMSTemplate = mongoose.model("SMSTemplate", smsTemplateSchema);

export default SMSTemplate;
