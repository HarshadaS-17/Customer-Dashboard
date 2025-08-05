import SMSTemplate from "../Model/smsTemplate.model.js";

// CREATE SMS Template
export const createSMSTemplate = async (req, res) => {
  try {
    const { templateName, body, category } = req.body;

    if (!templateName || !body || !category) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newTemplate = new SMSTemplate({ templateName, body, category });
    await newTemplate.save();

    res.status(201).json({
      message: "SMS template created successfully",
      data: newTemplate,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error creating SMS template",
      error: error.message,
    });
  }
};

// GET All SMS Templates
export const getAllSMSTemplates = async (req, res) => {
  try {
    const templates = await SMSTemplate.find().sort({ createdAt: -1 });

    res.status(200).json({
      message: "SMS templates fetched successfully",
      data: templates,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching SMS templates",
      error: error.message,
    });
  }
};

// UPDATE SMS Template
export const updateSMSTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const { templateName, body, category } = req.body;

    if (!templateName || !body || !category) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const updated = await SMSTemplate.findByIdAndUpdate(
      id,
      { templateName, body, category },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "SMS template not found" });
    }

    res.status(200).json({
      message: "SMS template updated successfully",
      data: updated,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating SMS template",
      error: error.message,
    });
  }
};

// DELETE SMS Template
export const deleteSMSTemplate = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await SMSTemplate.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "SMS template not found" });
    }

    res.status(200).json({
      message: "SMS template deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Error deleting SMS template",
      error: error.message,
    });
  }
};
