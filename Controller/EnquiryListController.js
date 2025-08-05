// import * as XLSX from "xlsx";
import csv from "csvtojson";
import XLSX from "xlsx";
import fs from "fs";
// import upload from "../middleware/multerMiddleware.js";
import Employee from "../Model/employeeMasterModel.js";
import EnquiryList from "../Model/EnquiryListModel.js";
import LoanRequirement from "../Model/loanLeadModel.js";
import { ApiError } from "../Utils/ApiError.js";
import { ApiResponse } from "../Utils/ApiResponse.js";
import { asyncHandler } from "../Utils/asyncHandler.js";
// Create a new enquiry
export const createEnquiry = async (req, res) => {
  try {
    const enquiry = new EnquiryList(req.body);
    await enquiry.save();
    res
      .status(201)
      .json(new ApiResponse(201, enquiry, "Enquiry created successfully"));
  } catch (error) {
    res.status(500).json({ message: "Error creating enquiry", error });
  }
};

// Get all enquiries
export const getAllEnquiries = async (req, res) => {
  try {
    const enquiries = await EnquiryList.find().populate({
      path: "remark",
      select: "leadType leadStage nextFollowUpDateTime status remarkText",
    });

    res.status(200).json(new ApiResponse(200, enquiries, "Enquiry data"));
  } catch (error) {
    res.status(500).json({ message: "Error fetching enquiries", error });
  }
};

// Get enquiry by ID
export const getEnquiryById = async (req, res) => {
  try {
    const enquiry = await EnquiryList.findById(req.params.id);
    if (!enquiry) {
      return res.status(404).json({ message: "Enquiry not found" });
    }
    res.status(200).json(enquiry);
  } catch (error) {
    res.status(500).json({ message: "Error fetching enquiry", error });
  }
};

// Update an enquiry
export const updateEnquiry = async (req, res) => {
  try {
    const updatedEnquiry = await EnquiryList.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updatedEnquiry) {
      return res.status(404).json({ message: "Enquiry not found" });
    }

    res
      .status(200)
      .json(
        new ApiResponse(200, updatedEnquiry, "Enquiry updated successfully")
      );
  } catch (error) {
    res.status(500).json({ message: "Error updating enquiry", error });
  }
};

// Delete an enquiry
export const deleteEnquiry = async (req, res) => {
  try {
    const deletedEnquiry = await EnquiryList.findByIdAndDelete(req.params.id);
    if (!deletedEnquiry) {
      return res.status(404).json({ message: "Enquiry not found" });
    }
    res.status(200).json({ message: "Enquiry deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting enquiry", error });
  }
};

export const updateAllocation = asyncHandler(async (req, res) => {
  try {
    const { enqId, empId } = req.body;

    const Enq = await EnquiryList.findById(enqId);

    if (!Enq) {
      throw new ApiError(400, "enquirty not found");
    }

    const emp = await Employee.findById(empId);
    if (!emp) {
      throw new ApiError(400, "Invalid EMployee");
    }

    Enq.allocatedTo = empId;
    await Enq.save();

    res.status(200).json(new ApiResponse(200, {}, "Successfully allocate"));
  } catch (error) {
    throw new ApiError(400, "Failed to change the alloation to emp");
  }
});

// transfer enquiery


// export const transferEnq = asyncHandler(async (req, res) => {
//   const { enquiryId } = req.params;
//   // Step 1: Find the enquiry
//   const enquiry = await EnquiryList.findById(enquiryId);
//   if (!enquiry) {
//     throw new ApiError(404, "Enquiry not found");
//   }

//   // Step 2: Transfer enquiry fields directly
//   const loanLeadData = {
//     enq: enquiry.toObject(), // Embed full object here

//     firstName: enquiry.applicant?.split(" ")[0] || "",
//     lastName: enquiry.applicant?.split(" ")[1] || "",
//     email: enquiry.email || "",
//     mobile: enquiry.mobile,
//     productType: enquiry.productType,
//     leadSource: enquiry.leadSource,
//     employmentType: enquiry.employmentType, // ✅ required field added

//     // These fields can be filled later
//     requiredLoanAmount: null,
//     branch: "",
//     ltv: null,
//     property: {
//       name: "",
//       state: "",
//       city: "",
//       pinCode: null,
//     },
//   };

//   // Step 3: Create LoanRequirement
//   const newLoanLead = await LoanRequirement.create(loanLeadData);

//   // Step 4: Delete enquiry
//   await EnquiryList.findByIdAndDelete(enquiryId);

//   // Step 5: Respond
//   return res
//     .status(200)
//     .json(new ApiResponse(200, newLoanLead, "Enquiry transferred and deleted"));
// });

export const transferEnq = asyncHandler(async (req, res) => {
  const { enquiryId } = req.params;
  
  // Step 1: Find the enquiry and populate the allocatedTo field to get employee details
  const enquiry = await EnquiryList.findById(enquiryId).populate({
    path: 'allocatedTo',
    select: 'employeeName' // assuming your Employee model has a 'name' field
  });
  
  if (!enquiry) {
    throw new ApiError(404, "Enquiry not found");
  }

  // Step 2: Transfer enquiry fields directly
  const loanLeadData = {
    enq: {
      ...enquiry.toObject(),
      allocatedToName: enquiry.allocatedTo?.employeeName || null // Add the employee name here
    },
    firstName: enquiry.applicant?.split(" ")[0] || "",
    lastName: enquiry.applicant?.split(" ")[1] || "",
    email: enquiry.email || "",
    mobile: enquiry.mobile,
    productType: enquiry.productType,
    leadSource: enquiry.leadSource,
    employmentType: enquiry.employmentType,

    // These fields can be filled later
    requiredLoanAmount: null,
    branch: "",
    ltv: null,
    property: {
      name: "",
      state: "",
      city: "",
      pinCode: null,
    },
  };

  // Step 3: Create LoanRequirement
  const newLoanLead = await LoanRequirement.create(loanLeadData);

  // Step 4: Delete enquiry
  await EnquiryList.findByIdAndDelete(enquiryId);

  // Step 5: Respond
  return res
    .status(200)
    .json(new ApiResponse(200, newLoanLead, "Enquiry transferred and deleted"));
});



export const importEnquiries = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, msg: "No file uploaded" });
    }

    const filePath = req.file.path;
    const ext = filePath.split(".").pop().toLowerCase();
    let jsonArray = [];

    // ✅ Parse based on file type
    if (ext === "csv") {
      jsonArray = await csv().fromFile(filePath);
    } else if (ext === "xlsx") {
      const workbook = XLSX.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      jsonArray = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
    }

    if (!jsonArray.length) {
      return res.status(400).json({ success: false, msg: "Empty file" });
    }

    // ✅ Map CSV/Excel data to your schema fields (all optional)
   const userData = jsonArray.map(row => ({
  title: row.title || row.Title || "",  // <-- ✅ Add this
  applicant: row.applicant || row.Applicant || "",
  email: row.email || row.Email || "",
  mobile: row.mobile || row.Mobile || "",
  allocatedTo: null,
  alternatePhone: row.alternatePhone || row.AlternatePhone || "",
  dateOfBirth: row.dateOfBirth ? new Date(row.dateOfBirth) : null,
  panNo: row.panNo || row.PanNo || "",
  employmentType: row.employmentType || row.EmploymentType || "",
  leadSource: row.leadSource || row.LeadSource || "",
  productType: row.productType || row.ProductType || "",
  companyName: row.companyName || row.CompanyName || "",
  monthlyIncome: parseFloat(row.monthlyIncome || row.MonthlyIncome || 0),
  payingEMI: parseFloat(row.payingEMI || row.PayingEMI || 0),
  totalWorkExperience: parseFloat(row.totalWorkExperience || 0),
  businessType: row.businessType || "",
  annualProfitAfterTax: parseFloat(row.annualProfitAfterTax || 0),
  annualTurnover: parseFloat(row.annualTurnover || 0),
  totalRunningBusinessYears: parseFloat(row.totalRunningBusinessYears || 0),
  professionalType: row.professionalType || "",
  annualGrossReceipts: parseFloat(row.annualGrossReceipts || 0),
  totalPracticeYears: parseFloat(row.totalPracticeYears || 0),
  occupationType: row.occupationType || "",
  status: row.status || "Not Contacted",
  remark: null
}));


    // ✅ Validate mandatory fields: name (applicant), email, and mobile
    const validData = userData.filter(d => 
      d.applicant && d.applicant.trim() !== "" && 
      d.email && d.email.trim() !== "" && 
      d.mobile && d.mobile.trim() !== ""
    );

    // Check if any rows were invalid
    const invalidRows = userData.length - validData.length;
    
    if (!validData.length) {
      fs.unlinkSync(filePath);
      return res.status(400).json({ 
        success: false, 
        msg: "No valid rows found. Missing required fields: Name (applicant), Email, or Mobile number" 
      });
    }

    await EnquiryList.insertMany(validData);

    // ✅ Delete uploaded file
    fs.unlinkSync(filePath);

    // Success response with details about imported and skipped rows
    const successMsg = invalidRows > 0 
      ? `Data imported successfully. Inserted ${validData.length} records, skipped ${invalidRows} invalid rows (missing required fields)`
      : `Data imported successfully. Inserted ${validData.length} records`;
    
    res.status(200).json({
      success: true,
      msg: successMsg,
      totalRows: userData.length,
      importedRows: validData.length,
      skippedRows: invalidRows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, msg: error.message });
  }
};


//  workingon this contrrller for allocated
// export const importEnquiries = async (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({ success: false, msg: "No file uploaded" });
//     }

//     const filePath = req.file.path;
//     const ext = filePath.split(".").pop().toLowerCase();
//     let jsonArray = [];

//     if (ext === "csv") {
//       jsonArray = await csv().fromFile(filePath);
//     } else if (ext === "xlsx") {
//       const workbook = XLSX.readFile(filePath);
//       const sheetName = workbook.SheetNames[0];
//       jsonArray = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
//     }

//     if (!jsonArray.length) {
//       return res.status(400).json({ success: false, msg: "Empty file" });
//     }

//     // 🔁 Use Promise.all to resolve allocations
//     const userData = await Promise.all(jsonArray.map(async (row) => {
//       let allocatedToId = null;

//       if (row.allocatedTo || row.AllocatedTo) {
//         const empName = row.allocatedTo || row.AllocatedTo;
//         const employee = await Employee.findOne({ fullName: empName }); // 🔍 Match by fullName or any other identifier
//         if (employee) allocatedToId = employee._id;
//       }

//       return {
//         title: row.title || row.Title || "",
//         applicant: row.applicant || row.Applicant || "",
//         email: row.email || row.Email || "",
//         mobile: row.mobile || row.Mobile || "",
//         allocatedTo: allocatedToId,
//         alternatePhone: row.alternatePhone || row.AlternatePhone || "",
//         dateOfBirth: row.dateOfBirth ? new Date(row.dateOfBirth) : null,
//         panNo: row.panNo || row.PanNo || "",
//         employmentType: row.employmentType || row.EmploymentType || "",
//         leadSource: row.leadSource || row.LeadSource || "",
//         productType: row.productType || row.ProductType || "",
//         companyName: row.companyName || row.CompanyName || "",
//         monthlyIncome: parseFloat(row.monthlyIncome || row.MonthlyIncome || 0),
//         payingEMI: parseFloat(row.payingEMI || row.PayingEMI || 0),
//         totalWorkExperience: parseFloat(row.totalWorkExperience || 0),
//         businessType: row.businessType || "",
//         annualProfitAfterTax: parseFloat(row.annualProfitAfterTax || 0),
//         annualTurnover: parseFloat(row.annualTurnover || 0),
//         totalRunningBusinessYears: parseFloat(row.totalRunningBusinessYears || 0),
//         professionalType: row.professionalType || "",
//         annualGrossReceipts: parseFloat(row.annualGrossReceipts || 0),
//         totalPracticeYears: parseFloat(row.totalPracticeYears || 0),
//         occupationType: row.occupationType || "",
//         status: row.status || "Not Contacted",
//         remark: null
//       };
//     }));

//     // ✅ Validate mandatory fields
//     const validData = userData.filter(d =>
//       d.applicant?.trim() && d.email?.trim() && d.mobile?.trim()
//     );

//     const invalidRows = userData.length - validData.length;

//     if (!validData.length) {
//       fs.unlinkSync(filePath);
//       return res.status(400).json({
//         success: false,
//         msg: "No valid rows found. Missing required fields: Name (applicant), Email, or Mobile number"
//       });
//     }

//     await EnquiryList.insertMany(validData);
//     fs.unlinkSync(filePath);

//     const successMsg = invalidRows > 0
//       ? `Data imported successfully. Inserted ${validData.length} records, skipped ${invalidRows} invalid rows`
//       : `Data imported successfully. Inserted ${validData.length} records`;

//     res.status(200).json({
//       success: true,
//       msg: successMsg,
//       totalRows: userData.length,
//       importedRows: validData.length,
//       skippedRows: invalidRows
//     });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ success: false, msg: error.message });
//   }
// };
