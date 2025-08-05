import BankDigitalProcess from "../Model/bankProductDigitalModel.js";

// ADD Digital Process Info (Create only if not exists)
export const addDigitalInfo = async (req, res) => {
  const { bankId, productId } = req.params;
  const { isDigitalProcess, link } = req.body;

  try {
    // Check if already exists
    const exists = await BankDigitalProcess.findOne({ bank: bankId, product: productId });
    if (exists) {
      return res.status(400).json({
        success: false,
        message: "Digital process info already exists for this bank and product.",
      });
    }

    const newDigitalInfo = await BankDigitalProcess.create({
      bank: bankId,
      product: productId,
      isDigitalProcess,
      link,
    });

    res.status(201).json({
      success: true,
      message: "Digital process info created successfully",
      data: newDigitalInfo,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error });
  }
};

// EDIT Digital Process Info (Update only if exists)
export const editDigitalInfo = async (req, res) => {
  const { bankId, productId } = req.params;
  const { isDigitalProcess, link } = req.body;

  try {
    const updatedDigitalInfo = await BankDigitalProcess.findOneAndUpdate(
      { bank: bankId, product: productId },
      { isDigitalProcess, link, updatedAt: Date.now() },
      { new: true }
    );

    if (!updatedDigitalInfo) {
      return res.status(404).json({
        success: false,
        message: "Digital process info not found for this bank and product.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Digital process info updated successfully",
      data: updatedDigitalInfo,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error });
  }
};

// UPSERT Digital Process Info (Add or Update in one)
export const upsertDigitalInfo = async (req, res) => {
  const { bankId, productId } = req.params;
  const { isDigitalProcess, link } = req.body;

  try {
    const digitalInfo = await BankDigitalProcess.findOneAndUpdate(
      { bank: bankId, product: productId },
      { isDigitalProcess, link },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      success: true,
      message: "Digital process info saved successfully",
      data: digitalInfo,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error });
  }
};


// ✅ Fetch Digital Info by Bank & Product
export const fetchDigitalInfo = async (req, res) => {
  const { bankId, productId } = req.params;

  try {
    const info = await BankDigitalProcess.findOne({
      bank: bankId,
      product: productId,
    });

    if (!info) {
      return res.status(200).json({ success: true, data: null }); // Not error, just no data
    }

    res.status(200).json({ success: true, data: info });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error", error });
  }
};