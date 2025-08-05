import UserBankDocumentModel from "../../Model/userDocuments/UserBankDocumentModel.js";

export const uploadUserBankDocument = async (req, res) => {
  try {
    const {
      userId,
      bankId,
      documentMasterId,
      selectedDocumentName,
      documentCategory,
      fileType
    } = req.body;

    // Check if file exists in the request
    if (!req.file && !req.body.fileUrl) {
      return res.status(400).json({ success: false, message: "File is required" });
    }

    // Use either the uploaded file path or the provided URL
    const fileUrl = req.file ? req.file.path : req.body.fileUrl;

    // Check if document already exists for this user, bank, and document type
    const existingDocument = await UserBankDocumentModel.findOne({
      userId,
      bankId,
      selectedDocumentName
    });

    let document;
    
    if (existingDocument) {
      // Update existing document
      existingDocument.fileUrl = fileUrl;
      existingDocument.fileType = fileType || req.file?.mimetype;
      existingDocument.updatedAt = new Date();
      document = await existingDocument.save();
    } else {
      // Create new document
      document = new UserBankDocumentModel({
        userId,
        bankId,
        documentMasterId,
        selectedDocumentName,
        documentCategory,
        fileUrl,
        fileType: fileType || req.file?.mimetype
      });
      await document.save();
    }

    res.status(200).json({ 
      success: true, 
      message: existingDocument ? "Document updated successfully" : "Document uploaded successfully", 
      data: document 
    });
  } catch (error) {
    console.error("Upload Error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server Error", 
      error: error.message 
    });
  }
};


// ✅ Get All Documents by User and Bank
export const getUserDocumentsByBank = async (req, res) => {
  try {
    const { userId, bankId } = req.params;

    const docs = await UserBankDocumentModel.find({ userId, bankId });

    res.status(200).json({
      success: true,
      message: "Documents fetched successfully.",
      data: docs
    });
  } catch (err) {
    console.error("Fetch Error:", err);
    res.status(500).json({ success: false, message: "Server Error", error: err.message });
  }
};

// ✅ Delete a Document
export const deleteUserDocument = async (req, res) => {
  try {
    const { documentId } = req.params;

    const deleted = await UserBankDocumentModel.findByIdAndDelete(documentId);

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Document not found" });
    }

    res.status(200).json({
      success: true,
      message: "Document deleted successfully.",
      data: deleted
    });
  } catch (err) {
    console.error("Delete Error:", err);
    res.status(500).json({ success: false, message: "Server Error", error: err.message });
  }
};


// ✅ Fetch all documents for a user (optional: filter by bank)
export const fetchUserBankDocuments = async (req, res) => {
  try {
    const { userId } = req.params;
    const { bankId } = req.query; // optional query param

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "Missing required parameter: userId",
      });
    }

    const query = { userId };
    if (bankId) {
      query.bankId = bankId;
    }

    const documents = await UserBankDocumentModel.find(query)
      .populate("bankId", "bankName")
      .populate("documentMasterId", "documentName loanType employmentType");

    res.status(200).json({
      success: true,
      message: "Documents fetched successfully",
      data: documents,
    });
  } catch (error) {
    console.error("Error fetching user documents:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching user documents",
      error: error.message,
    });
  }
};
