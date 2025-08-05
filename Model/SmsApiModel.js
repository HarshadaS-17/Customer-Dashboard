// import mongoose from "mongoose";

// const smsConfigSchema = new mongoose.Schema(
//   {
//     provider: {
//       type: String,
//       required: true,
//       enum: [
//         "twilio",
//         "nexmo",
//         "plivo",
//         "infobip",
//         "viber",
//         "whatsapp",
//         "telesign",
//         "sinch",
//         "clickatell",
//         "mailjet",
//         "textlocal",
//         "Other",
//       ],
//     },
//     twilioAccountSid: {
//       type: String,
//       required: true,
//     },
//     twilioAuthToken: {
//       type: String,
//       required: true,
//     },
//     twilioPhone: {
//       type: String,
//       required: true,
//     },
//     smsFrom: {
//       type: String,
//       required: true,
//     },
//     department: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Department",
//       required: true,
//     },
//   },
//   {
//     timestamps: true,
//   }
// );
// const SMSConfig = mongoose.model("SMSConfig", smsConfigSchema);

// export default SMSConfig;



import mongoose from "mongoose";

const smsConfigSchema = new mongoose.Schema(
  {
    provider: {
      type: String,
      required: true,
      enum: [
        "twilio",
        "nexmo",
        "plivo",
        "infobip",
        "viber",
        "whatsapp",
        "telesign",
        "sinch",
        "clickatell",
        "mailjet",
        "textlocal",
        "Other",
      ],
    },
    accountSid: {
      type: String,
      required: true,
    },
    authToken: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    smsFrom: {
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
const SMSConfig = mongoose.model("SMSConfig", smsConfigSchema);

export default SMSConfig;
