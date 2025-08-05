


import fs from "fs";
import csv from "csvtojson";
import XLSX from "xlsx";
import LoanApplication from "../Model/LoanApplicationModel.js";
import LoanRequirement from "../Model/loanLeadModel.js";
import { ApiError } from "../Utils/ApiError.js";
import { ApiResponse } from "../Utils/ApiResponse.js";
import { asyncHandler } from "../Utils/asyncHandler.js";

// ➤ Create Loan Requirement
export const createLoanRequirement = asyncHandler(async (req, res) => {
  const loan = await LoanRequirement.create(req.body);

  if (!loan) {
    throw new ApiError(400, "Failed to create loan requirement");
  }

  return res
    .status(201)
    .json(new ApiResponse(201, loan, "Loan requirement created successfully"));
});

// ➤ Get All Loan Requirements
export const getAllLoanRequirements = asyncHandler(async (req, res) => {
  const loans = await LoanRequirement.find();

  if (!loans.length) {
    throw new ApiError(404, "No loan requirements found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, loans, "Loan requirements fetched successfully")
    );
});

// ➤ Get Loan Requirement by ID (with application populated if available)
export const getLoanRequirementById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const loan = await LoanRequirement.findById(id);

  if (!loan) {
    throw new ApiError(404, "Loan requirement not found");
  }

  let application = null;
  if (loan.loanApplicationId) {
    application = await LoanApplication.findById(
      loan.loanApplicationId
    ).populate(
      "userId loanDetails.loanType loanDetails.state loanDetails.city loanDetails.preferredBank employmentDetails.employmentType"
    );
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        loan,
        ...(application && { application }),
      },
      "Loan requirement fetched successfully"
    )
  );
});

// ➤ Update Loan Requirement
export const updateLoanRequirement = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const {
    title,
    firstName,
    lastName,
    email,
    mobile,
    requiredLoanAmount,
    productType,
    leadSource,
    propertyFinalised,
    propertyStatus,
    propertyType,
    propertyValue,
    unitType,
    propertyAddress,
    propertyCity,
    propertyState,
    societyName,
    reraNumber,
    loanApplicationId,
  } = req.body;

  const updatedData = {
    title,
    firstName: firstName?.trim(),
    lastName: lastName?.trim(),
    email: email?.trim(),
    mobile,
    requiredLoanAmount: requiredLoanAmount
      ? Number(requiredLoanAmount)
      : undefined,
    productType,
    leadSource,
    propertyFinalised,
    propertyStatus,
    propertyType,
    propertyValue: propertyValue ? Number(propertyValue) : undefined,
    unitType,
    propertyAddress,
    propertyCity,
    propertyState,
    societyName,
    reraNumber,
    loanApplicationId,
  };

  // Clean out undefined values
  Object.keys(updatedData).forEach(
    (key) => updatedData[key] === undefined && delete updatedData[key]
  );

  const loan = await LoanRequirement.findByIdAndUpdate(id, updatedData, {
    new: true,
  });

  if (!loan) {
    throw new ApiError(404, "Loan requirement not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, loan, "Loan requirement updated successfully"));
});

// ➤ Delete Loan Requirement
export const deleteLoanRequirement = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const loan = await LoanRequirement.findByIdAndDelete(id);

  if (!loan) {
    throw new ApiError(404, "Loan requirement not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, loan, "Loan requirement deleted successfully"));
});


export const importLeads = async (req, res) => {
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

    // ✅ Validate if file has data
    if (!jsonArray.length) {
      fs.unlinkSync(filePath);
      return res.status(400).json({ success: false, msg: "Empty file" });
    }

    // ✅ Map each row dynamically
    const loanData = jsonArray.map(row => {
      return {
        // Whitelist allowed fields to avoid unwanted injection
        enq: row.enq || null,
        title: row.title || row.Title || "",
        firstName: row.firstName || row.FirstName || "",
        lastName: row.lastName || row.LastName || "",
        mobile: row.mobile || row.Mobile || "",
        productType:row.productType || row.productType || "",
        
      };
    });

    // ✅ Insert into DB
    await LoanRequirement.insertMany(loanData);

    // ✅ Delete uploaded file
    fs.unlinkSync(filePath);

    res.status(200).json({
      success: true,
      msg: `Loan Requirements imported successfully. Inserted ${loanData.length} records`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, msg: error.message });
  }
};
