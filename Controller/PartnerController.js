// controllers/partnerController.js
import Partner from "../Model/PartnerModel.js";
import EmailApiConfig from "../Model/EmailApiModel.js";
import nodemailer from "nodemailer";
import bcrypt from "bcryptjs"; // consistent with your loan flow
import { partnerGeneratePassword } from "../passwordGenerator/partnerGeneratePassword.js";
import Department from "../Model/DepartmentModel.js";
import { partnerWelcomeTemplate } from "../emailServices/partnerWelcomeTemplate.js";
import { passwordUpdatedNotificationTemplate } from "../emailServices/passwordUpdatedNotificationTemplate.js";
import jwt from "jsonwebtoken";

export const loginPartner = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log("🔐 Partner login attempt:", email);

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const partner = await Partner.findOne({ email });
    if (!partner) {
      return res.status(404).json({ message: "Partner not found" });
    }

    const isMatch = await bcrypt.compare(password, partner.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // JWT creation
    const token = jwt.sign(
      {
        id: partner._id,
        email: partner.email,
        role: "partner",
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    console.log("✅ Partner logged in:", partner.name);

    res.status(200).json({
      token,
      partner: {
        id: partner._id,
        name: partner.name,
        email: partner.email,
      },
      message: "Login successful",
    });
  } catch (error) {
    console.error("❌ Login error:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};




export const createPartner = async (req, res) => {
  try {
    console.log("🧾 Creating Partner:", req.body);

    // 1. Generate password
    const plainPassword = partnerGeneratePassword(10);
    const hashedPassword = await bcrypt.hash(plainPassword, 10);
    console.log("🔑 Partner Password:", plainPassword);
    console.log("🔐 Hashed Password:", hashedPassword.substring(0, 20) + "...");

    // 2. Save partner
    const partner = new Partner({
      ...req.body,
      password: hashedPassword,
    });

    await partner.save();
    console.log("✅ Partner saved with ID:", partner._id);

    // 3. Find admin department
    const adminDept = await Department.findOne({ name: "admin" });
    if (!adminDept) throw new Error("Admin department not found");

    // 4. Fetch email config for that department
    const emailConfig = await EmailApiConfig.findOne({ department: adminDept._id });
    if (!emailConfig) throw new Error("Email config for admin department not found");

    const transporter = nodemailer.createTransport({
  host: emailConfig.host,
  port: emailConfig.port, // 587
  secure: false, // ❌ NOT true for TLS on port 587
  auth: {
    user: emailConfig.username,
    pass: emailConfig.password,
  },
  tls: {
    rejectUnauthorized: false, // optional: allow self-signed or dev certs
  },
});


    // 6. Prepare mail content
    const mailOptions = {
      from: `${emailConfig.fromName} <${emailConfig.fromAddress}>`,
      to: partner.email,
      subject: "Your Partner Account Credentials",
      html: partnerWelcomeTemplate({
        name: partner.name,
        email: partner.email,
        password: plainPassword,
      }),
    };

    // 7. Send email
    await transporter.sendMail(mailOptions);
    console.log("📧 Partner welcome email sent to:", partner.email);

    // 8. Respond to frontend
    res.status(201).json({
      partner,
      msg: "Partner created and welcome email sent via admin department",
    });
  } catch (error) {
    console.error("❌ Partner creation error:", error.message);
    res.status(400).json({ message: error.message });
  }
};

export const changePartnerPassword = async (req, res) => {
  try {
    const { partnerId } = req.params;
    const { oldPassword, newPassword, confirmPassword } = req.body;

    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: "All password fields are required." });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: "New password and confirm password do not match." });
    }

    const partner = await Partner.findById(partnerId);
    if (!partner) {
      return res.status(404).json({ message: "Partner not found." });
    }

    const isMatch = await bcrypt.compare(oldPassword, partner.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Old password is incorrect." });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    partner.password = hashedPassword;
    await partner.save();
    console.log("✅ Password updated for:", partner.email);

    const adminDept = await Department.findOne({ name: "admin" });
    if (!adminDept) throw new Error("Admin department not found");

    const emailConfig = await EmailApiConfig.findOne({ department: adminDept._id });
    if (!emailConfig) throw new Error("Email config for admin department not found");

    const transporter = nodemailer.createTransport({
      host: emailConfig.host,
      port: emailConfig.port,
      secure: false,
      auth: {
        user: emailConfig.username,
        pass: emailConfig.password,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    const mailOptions = {
      from: `${emailConfig.fromName} <${emailConfig.fromAddress}>`,
      to: partner.email,
      subject: "Your Partner Password Has Been Updated",
      html: passwordUpdatedNotificationTemplate({ name: partner.name }),
    };

    await transporter.sendMail(mailOptions);
    console.log("📧 Password update email sent to:", partner.email);

    res.status(200).json({ message: "Password changed successfully and notification email sent." });
  } catch (error) {
    console.error("❌ Change password error:", error.message);
    res.status(500).json({ message: error.message });
  }
};




export const getAllPartners = async (req, res) => {
  try {
    const partners = await Partner.find();
    res.status(200).json(partners);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPartnerById = async (req, res) => {
  try {
    const partner = await Partner.findById(req.params.id);
    if (!partner) return res.status(404).json({ message: "Partner not found" });
    res.status(200).json(partner);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// export const createPartner = async (req, res) => {
//   try {
//     const partner = new Partner(req.body);
//     await partner.save();
//     res.status(201).json(partner);
//   } catch (error) {
//     res.status(400).json({ message: error.message });
//   }
// };

export const updatePartner = async (req, res) => {
  try {
    const partner = await Partner.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!partner) return res.status(404).json({ message: "Partner not found" });
    res.status(200).json(partner);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deletePartner = async (req, res) => {
  try {
    const partner = await Partner.findByIdAndDelete(req.params.id);
    if (!partner) return res.status(404).json({ message: "Partner not found" });
    res.status(200).json({ message: "Partner deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
