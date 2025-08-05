// controllers/emailApiController.js
import EmailApiConfig from "../Model/EmailApiModel.js";

// Create new config
export const createEmailConfig = async (req, res) => {
  try {
    const config = new EmailApiConfig(req.body);
    const saved = await config.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getAllConfigs = async (req, res) => {
  try {
    const configs = await EmailApiConfig.find().populate("department", "name");
    res.json(configs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// Get single config by ID
export const getConfigById = async (req, res) => {
  try {
    const config = await EmailApiConfig.findById(req.params.id);
    if (!config) return res.status(404).json({ message: "Not found" });
    res.json(config);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateEmailConfig = async (req, res) => {
  try {
    const updated = await EmailApiConfig.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updated)
      return res.status(404).json({ success: false, message: "Not found" });

    res.status(200).json({
      success: true,
      msg: "Email config updated!",
      data: updated, // ✅ this makes frontend happy
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message || "Failed to update email config",
    });
  }
};

// Delete config
export const deleteEmailConfig = async (req, res) => {
  try {
    const deleted = await EmailApiConfig.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
