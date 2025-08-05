// import twilio from "twilio";
// import dotenv from "dotenv";
// dotenv.config();

// const client = twilio(
//   process.env.TWILIO_ACCOUNT_SID,
//   process.env.TWILIO_AUTH_TOKEN
// );

// export const sendSMSViaTwilio = async (to, body) => {
//   const message = await client.messages.create({
//     body,
//     from: process.env.TWILIO_PHONE,
//     to,
//   });
//   return message;
// };


// SMS & voice call

import twilio from "twilio";
import SMSApiConfig from "../Model/SmsApiModel.js";
export const sendSMSViaTwilio = async (to, subject, body) => {
  try {
    const config = await SMSApiConfig.findOne().sort({ createdAt: -1 });
    if (!config) throw new Error("No Twilio config found in database.");

    const client = twilio(config.accountSid, config.authToken);

    const messageData = {
      from: config.smsFrom,
      to,
      body: `${subject}\n${body}`,
    };

    console.log("📦 Sending SMS with data:", messageData);
    const message = await client.messages.create(messageData);

    return message;
  } catch (error) {
    console.error("❌ SMS Send Error:", error.message);
    throw error;
  }
};

export const makeVoiceCallViaTwilio = async (to, from, voiceUrl) => {
  try {
    const config = await SMSApiConfig.findOne().sort({ createdAt: -1 });
    if (!config) throw new Error("No Twilio config found in database.");

    const client = twilio(config.accountSid, config.authToken);

    const callData = {
      to,
      from: from || config.smsFrom, // use provided or fallback to DB
      url: voiceUrl || "https://demo.twilio.com/docs/voice.xml", // dynamic fallback
    };

    console.log("📞 Initiating Call with:", callData);
    const call = await client.calls.create(callData);

    return call;
  } catch (error) {
    console.error("❌ Call Error:", error.message);
    throw error;
  }
};
