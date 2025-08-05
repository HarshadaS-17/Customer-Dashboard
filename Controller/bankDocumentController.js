// Correct import
import BankDocumentModel from "../Model/bankDocumentModel.js";  // make sure filename matches

// Save or update document selections
export const saveDocumentSelections = async (req, res) => {
  try {
    const { bankId, documentMasterId, selectedDocuments } = req.body;

    const existing = await BankDocumentModel.findOne({ bankId, documentMasterId });

    if (existing) {
      existing.selectedDocuments = selectedDocuments;
      await existing.save();
      return res.status(200).json({ message: "Selection updated successfully" });
    }

    const newSelection = new BankDocumentModel({
      bankId,
      documentMasterId,
      selectedDocuments
    });

    await newSelection.save();
    res.status(201).json({ message: "Selection saved successfully" });

  } catch (error) {
    console.error("Error saving document selection:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Get selections for a bank
export const getBankDocumentsByBankId = async (req, res) => {
  const { bankId } = req.params;

  try {
    const selections = await BankDocumentModel.find({ bankId })
      .populate("documentMasterId") // loanType + employmentType
      .populate("bankId"); // bank name

    if (!selections || selections.length === 0) {
      return res.status(404).json({ message: "No document selections found for this bank." });
    }

    const result = selections.map((sel) => ({
      loanType: sel.documentMasterId?.productType,
      employmentType: sel.documentMasterId?.employmentType,
      bankId: sel.bankId?._id,
      bankName: sel.bankId?.name,
      documents: sel.selectedDocuments.map((doc) => doc.name),
    }));

    res.status(200).json(result);
  } catch (error) {
    console.error("Error fetching bank documents:", error);
    res.status(500).json({ message: "Server error" });
  }
};



// GET documents by bank, employmentType, and loanType
// // Get eligible banks for given userType & loanType
// export const getBanksByUserTypeAndLoanType = async (req, res) => {
//   const { userType, loanType } = req.query;

//   try {
//     const allConfigs = await BankDocumentModel.find()
//       .populate({
//         path: "documentMasterId",
//         match: {
//           employmentType: userType,
//           productType: loanType
//         }
//       })
//       .populate("bankId");

//     // Remove entries where documentMasterId didn't match
//     const filtered = allConfigs.filter(doc => doc.documentMasterId && doc.bankId);

//     // Unique banks
//     const uniqueBanksMap = {};
//     filtered.forEach(doc => {
//       const bankId = doc.bankId._id.toString();
//       if (!uniqueBanksMap[bankId]) {
//         uniqueBanksMap[bankId] = {
//           _id: doc.bankId._id,
//           name: doc.bankId.name,
//           code: doc.bankId.code || null
//         };
//       }
//     });

//     const result = Object.values(uniqueBanksMap);
//     res.status(200).json(result);

//   } catch (error) {
//     console.error("Error fetching eligible banks:", error);
//     res.status(500).json({ message: "Server Error" });
//   }
// };


export const getAllBankDocumentSelections = async (req, res) => {
  try {
    const selections = await BankDocumentModel.find()
      .populate("bankId", "name code")                  // populate bank name & code
      .populate("documentMasterId", "productType employmentType");  // populate loanType & employmentType

    res.status(200).json(selections);
  } catch (error) {
    console.error("Error getting all bank document selections:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// GET: Retrieve saved selections
export const getSavedDocumentSelections = async (req, res) => {
  try {
    const { bankId, documentMasterId } = req.query;

    const existing = await BankDocumentModel.findOne({ bankId, documentMasterId });

    if (!existing) {
      return res.status(200).json({ selectedDocuments: [] });
    }

    res.status(200).json({ selectedDocuments: existing.selectedDocuments });
  } catch (error) {
    console.error("Fetch error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
