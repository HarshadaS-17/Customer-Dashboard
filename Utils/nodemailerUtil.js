// At Time one Email Statics for  with .env
// import nodemailer from "nodemailer";
// import dotenv from "dotenv";
// dotenv.config();
// const transporter = nodemailer.createTransport({
//   host: "smtp.gmail.com",
//   port: 587,
//   secure: false, // Use true only if using port 465
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASS, // Must be the App Password
//   },
// });

// async function sendEmailUtil(to, subject, text) {
//   try {
//     const mailOptions = {
//       from: process.env.EMAIL_USER,
//       to,
//       subject,
//       text,
//     };
//     const emailResponse = await transporter.sendMail(mailOptions);
//     return emailResponse;
//   } catch (error) {
//     console.error("Email sending error:", error);
//   }
// }

// export default sendEmailUtil;

// At Time one Email Dynamics for without .env


// import nodemailer from "nodemailer";
// import EmailApiConfig from "../Model/EmailApiModel.js";

// async function sendEmailUtil(to, subject, text) {
//   try {
//     const config = await EmailApiConfig.findOne().sort({ createdAt: -1 });

//     if (!config) {
//       throw new Error("No email configuration found.");
//     }

//     const transporter = nodemailer.createTransport({
//       host: config.host,
//       port: config.port,
//       secure: config.security === "ssl", // true only if using SSL (port 465)
//       auth: {
//         user: config.username,
//         pass: config.password,
//       },
//       tls:
//         config.security === "tls" ? { rejectUnauthorized: false } : undefined,
//     });

//     const mailOptions = {
//       from: `"${config.fromName}" <${config.fromAddress}>`,
//       to,
//       subject,
//       text,
//     };

//     const emailResponse = await transporter.sendMail(mailOptions);
//     return emailResponse;
//   } catch (error) {
//     console.error("Dynamic Email Error:", error);
//     throw error;
//   }
// }

// export default sendEmailUtil;



// At Time Departmentwise Email Dynamics for without .env


// import nodemailer from "nodemailer";
// import EmailApiConfig from "../Model/EmailApiModel.js";

// async function sendEmailUtil(to, subject, text, department) {
//   try {
//     // 🔍 Find config based on department
//     const config = await EmailApiConfig.findOne({ department }).sort({
//       createdAt: -1,
//     });

//     if (!config) {
//       throw new Error(
//         `No email configuration found for department: ${department}`
//       );
//     }

//     const transporter = nodemailer.createTransport({
//       host: config.host,
//       port: config.port,
//       secure: config.security === "ssl", // true for SSL (usually port 465)
//       auth: {
//         user: config.username,
//         pass: config.password,
//       },
//       tls:
//         config.security === "tls" ? { rejectUnauthorized: false } : undefined,
//     });

//     const mailOptions = {
//       from: `"${config.fromName}" <${config.fromAddress}>`,
//       to,
//       subject,
//       text,
//     };

//     const emailResponse = await transporter.sendMail(mailOptions);
//     return emailResponse;
//   } catch (error) {
//     console.error("Dynamic Email Error:", error);
//     throw error;
//   }
// }

// export default sendEmailUtil;


// import nodemailer from "nodemailer";
// import EmailApiConfig from "../Model/EmailApiModel.js";
// import mongoose from "mongoose";

// async function sendEmailUtil(to, subject, text, departmentId) {
//   try {
//     // 🔍 Fetch config based on department
//     const config = await EmailApiConfig.findOne({
//       department: new mongoose.Types.ObjectId(departmentId),
//     }).sort({ createdAt: -1 });

//     if (!config) throw new Error("No email config found for this department.");

//     const transporter = nodemailer.createTransport({
//       host: config.host,
//       port: config.port,
//       secure: config.security === "ssl", // true if using SSL
//       auth: {
//         user: config.username,
//         pass: config.password,
//       },
//       tls:
//         config.security === "tls" ? { rejectUnauthorized: false } : undefined,
//     });

//     const mailOptions = {
//       from: `"${config.fromName}" <${config.fromAddress}>`,
//       to,
//       subject,
//       text,
//     };

//     return await transporter.sendMail(mailOptions);
//   } catch (error) {
//     console.error("❌ Dynamic Email Error:", error);
//     throw error;
//   }
// }

// export default sendEmailUtil;


import nodemailer from "nodemailer";
import EmailApiConfig from "../Model/EmailApiModel.js";
import mongoose from "mongoose";

async function sendEmailUtil(to, subject, text, departmentId) {
  try {
    // 🔍 Fetch the latest config for the department
    const config = await EmailApiConfig.findOne({
      department: new mongoose.Types.ObjectId(departmentId),
    }).sort({ createdAt: -1 });

    if (!config) throw new Error("No email config found for this department.");

    const transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.security === "ssl", // true if using SSL
      auth: {
        user: config.username,
        pass: config.password,
      },
      tls:
        config.security === "tls" ? { rejectUnauthorized: false } : undefined,
    });

    const mailOptions = {
      from: `"${config.fromName}" <${config.fromAddress}>`,
      to,
      subject,
      text,
    };

    const info = await transporter.sendMail(mailOptions);

    console.log("📤 Email sent:", info.messageId);

    return {
      success: true,
      messageId: info.messageId,
      response: info.response,
    };
  } catch (error) {
    console.error("❌ Email sending failed:", error);
    throw error;
  }
}

export default sendEmailUtil;
