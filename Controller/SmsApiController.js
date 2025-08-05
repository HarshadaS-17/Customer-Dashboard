import SmsApi from "../Model/SmsApiModel.js";

// Create
export const createSmsApi = async (req, res) => {
  try {
    const smsConfig = await SmsApi.create(req.body);
    res.status(201).json(smsConfig);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Get All
export const getAllSmsApis = async (req, res) => {
  try {
    const configs = await SmsApi.find().populate("department", "name");
    res.status(200).json(configs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Get Single by ID
export const getSmsApiById = async (req, res) => {
  try {
    const { id } = req.params;
    const smsConfig = await SmsApi.findById(id).populate("department", "name");
    if (!smsConfig) {
      return res.status(404).json({ error: "SMS API not found" });
    }
    res.status(200).json(smsConfig);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Update
export const updateSmsApi = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await SmsApi.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.status(200).json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Delete
export const deleteSmsApi = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await SmsApi.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ error: "Not found" });
    res.status(200).json({ message: "Deleted successfully" });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
