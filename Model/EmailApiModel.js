// models/EmailApiConfig.js
import mongoose from "mongoose";

const emailApiConfigSchema = new mongoose.Schema(
  {
    provider: {
      type: String,
      required: true,
      enum: [
        "Webmail",
        "Gmail",
        "Outlook",
        "Zoho",
        "Mailgun",
        "SendGrid",
        "Amazon SES",
        "Other",
      ],
    },
    driver: {
      type: String,
      required: true,
      enum: ["SMTP", "SENDMAIL", "MAILGUN"],
      default: "SMTP",
    },
    providerName: {
      type: String,
      required: true,
    },
    host: {
      type: String,
      required: true,
    },
    port: {
      type: Number,
      required: true,
    },
    security: {
      type: String,
      enum: ["none", "ssl", "tls"],
      default: "none",
    },
    username: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    fromAddress: {
      type: String,
      required: true,
    },
    fromName: {
      type: String,
      required: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department", 
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const EmailApiConfig = mongoose.model("EmailApiConfig", emailApiConfigSchema);

export default EmailApiConfig;
