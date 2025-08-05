import Document from "../Model/DocumentModel.js";

// Create Document
export const createDocument = async (req, res) => {
  try {
    const newDocument = new Document(req.body);
    await newDocument.save();
    res.status(201).json(newDocument);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get All Documents
export const getAllDocuments = async (req, res) => {
  try {
    const documents = await Document.find();
    res.status(200).json(documents);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get Single Document by ID
export const getDocumentById = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) return res.status(404).json({ error: "Not Found" });
    res.status(200).json(document);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update Document
export const updateDocument = async (req, res) => {
  try {
    console.log('Updating document ID:', req.params.id); // Debug log
    console.log('Update data:', req.body); // Debug log
    
    const { id } = req.params;
    
    // Validate ID
    if (!id) {
      return res.status(400).json({ 
        error: 'Document ID is required',
        success: false 
      });
    }
    
    // Update document and return the new version
    const updated = await Document.findByIdAndUpdate(
      id, 
      req.body, 
      {
        new: true, // Return updated document
        runValidators: true, // Run schema validators
      }
    );
    
    if (!updated) {
      return res.status(404).json({ 
        error: 'Document not found',
        success: false 
      });
    }
    
    console.log('Updated document:', updated); // Debug log
    
    res.status(200).json({
      success: true,
      msg: 'Document updated successfully',
      data: updated
    });
    
  } catch (err) {
    console.error('Update error:', err); // Debug log
    res.status(400).json({ 
      error: err.message,
      success: false 
    });
  }
};


// Delete Document
export const deleteDocument = async (req, res) => {
  try {
    await Document.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Deleted Successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
