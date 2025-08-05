import LoanApplication from "../Model/LoanApplicationModel.js";
import BankMasterModel from "../Model/BankMasterModel.js";
import LoanCriteria from "../Model/LoanCriteriaModel.js";
import CibilScore from "../Model/userCibilScore.js"; // ✅ Correct model name
import calculateLoanEligibility from "../Utils/calculateLoanEligibility.js";
import calculateLoanEligibilitySimplified from "../Utils/calculateLoanEligibilitySimplified.js"
import LoanRequirement from "../Model/loanLeadModel.js"
import bcrypt from "bcryptjs";
import sendEmailUtil from "../Utils/nodemailerUtil.js"; 
import DepartmentModel from "../Model/DepartmentModel.js";

import Offer from "../Model/offerModel.js";

export const getLoanEligibility = async (req, res) => {
  console.log('Full req.params:', req.params);
  console.log('Full req.query:', req.query);
  console.log('Full req.body:', req.body);

  const { userId } = req.params;
  console.log('Extracted userId:', userId);

  try {
    // ✅ Fetch Loan Application
    const application = await LoanApplication.findOne({ userId });
    if (!application) {
      return res.status(404).json({ message: "Loan application not found for the given userId." });
    }

    // ✅ Fetch Cibil Score
    const cibilScoreDoc = await CibilScore.findOne({ userId });
    if (!cibilScoreDoc) {
      return res.status(404).json({ message: "Cibil score not found for the given userId." });
    }
    const cibilScore = cibilScoreDoc.cibilScore;

    // ✅ Get all banks with active products
    const allBanksRaw = await BankMasterModel.aggregate([
      { $unwind: "$products" },
      { $match: { "products.isActive": true } },
      {
        $lookup: {
          from: "products",
          localField: "products.product",
          foreignField: "_id",
          as: "productDetails"
        }
      },
      { $unwind: "$productDetails" },
      {
        $group: {
          _id: "$_id",
          name: { $first: "$name" },
          activeProducts: {
            $push: {
              productId: "$productDetails._id",
              productName: "$productDetails.name"
            }
          }
        }
      }
    ]);

    // ✅ Fetch loan criteria per bank-product pair
    const bankCriteriaMap = {};
    for (const bank of allBanksRaw) {
      const bankId = bank._id.toString();
      for (const product of bank.activeProducts) {
        const productId = product.productId.toString();
        const criteriaList = await LoanCriteria.find({ bankId, productId });
        if (!bankCriteriaMap[bankId]) bankCriteriaMap[bankId] = {};
        bankCriteriaMap[bankId][productId] = criteriaList;
      }
    }

    // ✅ Prepare user input for eligibility calculation
    const userInput = {
      dateOfBirth: application.loanDetails?.dateOfBirth,
      employmentType: application.employmentDetails?.employmentType,
      natureOfEmployer: application.employmentDetails?.natureOfEmployer,
      loanType: application.loanDetails?.loanType,
      cibilScore: cibilScore, // ✅ Correct cibil score value
      loanRequired: application.loanDetails?.loanAmount,
      monthlyNetSalary: application.employmentDetails?.monthlyNetSalary || 0,
      annualTurnover: application.employmentDetails?.annualTurnover || 0,
      netProfit: application.employmentDetails?.netProfit || 0,
      netAnnualIncome: application.employmentDetails?.netAnnualIncome || 0,
      existingEMIs: application.financialDetails?.existingEMIs || 0,
      proposedEMI: application.financialDetails?.proposedEMI || 0,
      propertyValue: application.loanDetails?.propertyValue || 0,
      preferredBank: application.loanDetails?.preferredBank || [],
      monthlyGrossSalary: application.employmentDetails?.monthlyGrossSalary || 0,
      netIncome: application.employmentDetails?.netIncome || 0,

      bankData: allBanksRaw,
      criteriaData: bankCriteriaMap
    };

    // ✅ Calculate eligibility
    const result = calculateLoanEligibility(userInput);
    return res.status(200).json(result);
  } catch (error) {
    console.error("❌ Error:", error);
    return res.status(500).json({ message: "Server error while evaluating eligibility." });
  }
};




// export const checkLoanEligibilityFromFrontend = async (req, res) => {
//   console.log("📥 Frontend eligibility check request received");
//   console.log("Request Body:", req.body);

//   try {
//     const {
//       cibilScore = 800,
//       loanType = "",
//       applicant = {},
//       coApplicants = []
//     } = req.body;

//     const {
//       dateOfBirth,
//       employmentType,
//       monthlyNetSalary = 0,
//       monthlyGrossSalary = 0,
//       otherIncome = 0,
//       existingEMIs = 0
//     } = applicant;

//     // Aggregate income & EMIs
//     let totalNetIncome = monthlyNetSalary + otherIncome;
//     let totalGrossIncome = monthlyGrossSalary;
//     let totalExistingEMIs = existingEMIs;

//     coApplicants.forEach((co) => {
//       const coNet = (co.monthlyNetSalary || 0) + (co.otherIncome || 0);
//       totalNetIncome += coNet;
//       totalGrossIncome += co.monthlyGrossSalary || 0;
//       totalExistingEMIs += co.existingEMIs || 0;
//     });

//     const netAnnualIncome = totalNetIncome * 12;
//     const annualGrossIncome = totalGrossIncome * 12;

//     console.log("💰 Total Net Income:", totalNetIncome);
//     console.log("💸 Total Existing EMIs:", totalExistingEMIs);

//     // 🔍 Get banks and products for loanType
//     const allBanksRaw = await BankMasterModel.aggregate([
//       { $unwind: "$products" },
//       { $match: { "products.isActive": true } },
//       {
//         $lookup: {
//           from: "products",
//           localField: "products.product",
//           foreignField: "_id",
//           as: "productDetails"
//         }
//       },
//       { $unwind: "$productDetails" },
//       {
//         $group: {
//           _id: "$_id",
//           name: { $first: "$name" },
//           activeProducts: {
//             $push: {
//               productId: "$productDetails._id",
//               productName: "$productDetails.name"
//             }
//           }
//         }
//       }
//     ]);

//     const filteredBanks = allBanksRaw.filter((bank) =>
//       bank.activeProducts.some(
//         (product) => product.productName.toLowerCase() === loanType.toLowerCase()
//       )
//     );

//     console.log("🏦 Filtered Banks:", filteredBanks.map(b => b.name));

//     // 🧠 Fetch criteria for these banks/products
//     const bankCriteriaMap = {};
//     for (const bank of filteredBanks) {
//       const bankId = bank._id.toString();
//       for (const product of bank.activeProducts) {
//         const productId = product.productId.toString();
//         const criteriaList = await LoanCriteria.find({ bankId, productId });
//         if (!bankCriteriaMap[bankId]) bankCriteriaMap[bankId] = {};
//         bankCriteriaMap[bankId][productId] = criteriaList;
//       }
//     }

//     // 💳 Fetch processing fees from Offer model for each bank
//     const bankProcessingFees = {};
//     console.log("🔍 Fetching processing fees for banks...");
    
//     for (const bank of filteredBanks) {
//       const bankName = bank.name;
//       console.log(`🏦 Searching offers for bank: ${bankName}`);
      
//       // Case-insensitive regex search for bank name
//       const offerData = await Offer.findOne({
//         bankName: { $regex: new RegExp(bankName, 'i') }
//       });
      
//       if (offerData) {
//         bankProcessingFees[bankName] = {
//           processingFee: offerData.processingFee,
//           discount: offerData.discount,
//           houslyCashback: offerData.houslyCashback,
//           validTill: offerData.validTill
//         };
//         console.log(`✅ Found processing fee for ${bankName}:`, offerData.processingFee);
//       } else {
//         bankProcessingFees[bankName] = {
//           processingFee: "Not Available",
//           discount: "Not Available",
//           houslyCashback: "Not Available",
//           validTill: null
//         };
//         console.log(`❌ No offer found for ${bankName}`);
//       }
//     }

//     console.log("💳 All Bank Processing Fees:", bankProcessingFees);

//     // 📦 Final input for calculator
//     const userInput = {
//       cibilScore,
//       loanType,
//       applicant,
//       coApplicants,
//       bankData: filteredBanks,
//       criteriaData: bankCriteriaMap
//     };

//     // ✅ Calculate eligibility
//     const result = calculateLoanEligibilitySimplified(userInput);

//     // Add processing fees to result
//     result.bankProcessingFees = bankProcessingFees;

//     console.log("✅ Eligibility Result with Processing Fees:", result);
//     return res.status(200).json(result);

//   } catch (error) {
//     console.error("❌ Error in eligibility check:", error);
//     return res.status(500).json({
//       message: "Server error while checking loan eligibility."
//     });
//   }
// };

export const checkLoanEligibilityFromFrontend = async (req, res) => {
  console.log("📥 Frontend eligibility check request received");
  console.log("Request Body:", req.body);

  try {
    const {
      cibilScore = 800,
      loanType = "",
      applicant = {},
      coApplicants = []
    } = req.body;

    const {
      dateOfBirth,
      employmentType,
      monthlyNetSalary = 0,
      monthlyGrossSalary = 0,
      otherIncome = 0,
      existingEMIs = 0
    } = applicant;

    // Aggregate income & EMIs
    let totalNetIncome = monthlyNetSalary + otherIncome;
    let totalGrossIncome = monthlyGrossSalary;
    let totalExistingEMIs = existingEMIs;

    coApplicants.forEach((co) => {
      const coNet = (co.monthlyNetSalary || 0) + (co.otherIncome || 0);
      totalNetIncome += coNet;
      totalGrossIncome += co.monthlyGrossSalary || 0;
      totalExistingEMIs += co.existingEMIs || 0;
    });

    const netAnnualIncome = totalNetIncome * 12;
    const annualGrossIncome = totalGrossIncome * 12;

    console.log("💰 Total Net Income:", totalNetIncome);
    console.log("💸 Total Existing EMIs:", totalExistingEMIs);

    // 🔍 Get banks and products for loanType
    const allBanksRaw = await BankMasterModel.aggregate([
      { $unwind: "$products" },
      { $match: { "products.isActive": true } },
      {
        $lookup: {
          from: "products",
          localField: "products.product",
          foreignField: "_id",
          as: "productDetails"
        }
      },
      { $unwind: "$productDetails" },
      {
        $group: {
          _id: "$_id",
          name: { $first: "$name" },
          activeProducts: {
            $push: {
              productId: "$productDetails._id",
              productName: "$productDetails.name"
            }
          }
        }
      }
    ]);

    const filteredBanks = allBanksRaw.filter((bank) =>
      bank.activeProducts.some(
        (product) => product.productName.toLowerCase() === loanType.toLowerCase()
      )
    );

    console.log("🏦 Filtered Banks:", filteredBanks.map(b => b.name));

    // 🧠 Fetch criteria for these banks/products
    const bankCriteriaMap = {};
    for (const bank of filteredBanks) {
      const bankId = bank._id.toString();
      for (const product of bank.activeProducts) {
        const productId = product.productId.toString();
        const criteriaList = await LoanCriteria.find({ bankId, productId });
        if (!bankCriteriaMap[bankId]) bankCriteriaMap[bankId] = {};
        bankCriteriaMap[bankId][productId] = criteriaList;
      }
    }

    // 💳 Fetch processing fees from Offer model for each bank
    const bankProcessingFees = {};
    console.log("🔍 Fetching processing fees for banks...");
    
    for (const bank of filteredBanks) {
      const bankName = bank.name;
      console.log(`🏦 Searching offers for bank: ${bankName}`);
      
      // Case-insensitive regex search for bank name
      const offerData = await Offer.findOne({
        bankName: { $regex: new RegExp(bankName, 'i') }
      });
      
      if (offerData) {
        bankProcessingFees[bankName] = {
          processingFee: offerData.processingFee,
          discount: offerData.discount,
          houslyCashback: offerData.houslyCashback,
          validTill: offerData.validTill
        };
        console.log(`✅ Found processing fee for ${bankName}:`, offerData.processingFee);
      } else {
        bankProcessingFees[bankName] = {
          processingFee: "Not Available",
          discount: "Not Available",
          houslyCashback: "Not Available",
          validTill: null
        };
        console.log(`❌ No offer found for ${bankName}`);
      }
    }

    console.log("💳 All Bank Processing Fees:", bankProcessingFees);

    // 📦 Final input for calculator - ✅ Now includes bankProcessingFees
    const userInput = {
      cibilScore,
      loanType,
      applicant,
      coApplicants,
      bankData: filteredBanks,
      criteriaData: bankCriteriaMap,
      bankProcessingFees: bankProcessingFees // ✅ Pass processing fees to calculator
    };

    // ✅ Calculate eligibility
    const result = calculateLoanEligibilitySimplified(userInput);

    // ✅ Processing fees are now included in each bank object within eligibleBanks
    // So we don't need to add them separately
    
    console.log("✅ Eligibility Result with Processing Fees:", result);
    return res.status(200).json(result);

  } catch (error) {
    console.error("❌ Error in eligibility check:", error);
    return res.status(500).json({
      message: "Server error while checking loan eligibility."
    });
  }
};



export const createLoanApplication = async (req, res) => {
  console.log("🚀 Creating Loan Application:", req.body);

  try {
    const { userId } = req.params;

    // Generate random password
    const plainPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    console.log("🔑 Generated Password:", plainPassword);
    console.log("🔐 Hashed Password:", hashedPassword.substring(0, 20) + "...");

    // Ensure loanDetails exists
    if (!req.body.loanDetails) req.body.loanDetails = {};
    req.body.loanDetails.password = hashedPassword;

    // Create new application
    const application = new LoanApplication({
      ...req.body,
      userId,
    });

    // Save the application
    const savedApplication = await application.save();

    console.log("✅ Application saved with ID:", savedApplication._id);
const user = await LoanApplication.findOne({ 
  "loanDetails.email": new RegExp(`^${email.trim()}$`, "i") 
});

    // Link application to loan lead
    const loanLead = await LoanRequirement.findById(userId);
    if (!loanLead) {
      console.error("❌ Loan lead not found");
      return res.status(404).json({ message: "Loan lead not found" });
    }

    loanLead.loanApllicationId = savedApplication._id;
    await loanLead.save();

    // Fetch department ID for email
    const salesDepartment = await DepartmentModel.findOne({ name: "sales" });
    if (!salesDepartment) throw new Error("Sales department not found");
    const salesDepartmentId = salesDepartment._id;

    // Send email
    const email = application.loanDetails.email;
    const subject = "Your Loan Application Login Details";
    const text = `
Welcome to Loan Platform!

Your loan application has been submitted successfully.

Here are your login details:
Email: ${email}
Password: ${plainPassword}

Login at: https://yourapp.com/login

We recommend you change your password after first login.
    `.trim();

    try {
      await sendEmailUtil(email, subject, text, salesDepartmentId);
      console.log("✅ Email sent to:", email);
    } catch (emailError) {
      console.error("❌ Failed to send email:", emailError.message);
    }

    res.status(201).json({
      message: "Loan application submitted & credentials sent via email",
      data: savedApplication,
    });
  } catch (error) {
    console.error("❌ Error:", error.message);
    res.status(400).json({
      message: "Failed to submit loan application",
      error: error.message,
    });
  }
};



export const loginUser = async (req, res) => {
  try {
    const { email, password, userId } = req.body;

    // Step 1: Validate input
    if (!password || (!email && !userId)) {
      return res.status(400).json({ message: "Email/User ID and password are required" });
    }

    // Step 2: Build dynamic query
    const query = userId
      ? { userId }
      : { "loanDetails.email": new RegExp(`^${email.trim()}$`, "i") };

    // Step 3: Find the most recent application (if duplicates exist)
    const user = await LoanApplication.findOne(query).sort({ createdAt: -1 });

    // Step 4: Check if user exists
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Step 5: Check if password is set
    const hashedPassword = user?.loanDetails?.password;
    if (!hashedPassword) {
      return res.status(400).json({ message: "No password set for this user" });
    }

    // Step 6: Compare passwords
    const isMatch = await bcrypt.compare(password, hashedPassword);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid password" });
    }

    // ✅ SUCCESS
    return res.status(200).json({
      message: "Login successful",
      userId: user.userId,
      fullName: user.loanDetails.fullName,
      email: user.loanDetails.email,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Server error during login" });
  }
};


// Create a new loan application
// export const createLoanApplication = async (req, res) => {
//   console.log("Creating Loan Application:", req.body);

//   try {
//     const { userId } = await req.params;

//     const application = new LoanApplication(req.body);
//     console.log("Application Data:", application);

//     application.userId = userId;

//     const loanLead = await LoanRequirement.findById(userId);

//     console.log("Loan Lead Data:", loanLead);
//     loanLead.loanApllicationId = application._id;
//     await loanLead.save();

//     const savedApplication = await application.save();

//     if (!savedApplication) {
//       return res
//         .status(400)
//         .json({ message: "Failed to save loan application" });
//     }

//     res.status(201).json({
//       message: "Loan application submitted successfully",
//       data: savedApplication,
//     });
//   } catch (error) {
//     res.status(400).json({
//       message: "Failed to submit loan application",
//       error: error.message,
//     });
//   }
// };

// Get all loan applications
export const getAllLoanApplications = async (req, res) => {
  try {
    console.log("Fetching all loan applications", req.body);

    const applications = await LoanApplication.find()
      // .populate('loanDetails.state') // ✅ Only use this if `state` is a referenced ObjectId
      .setOptions({ strictPopulate: false }); // use this ONLY if you must populate undeclared fields

    res.status(200).json({
      message: "Loan applications fetched successfully",
      data: applications,
    });
  } catch (error) {
    console.error("Error fetching loan applications:", error.message);
    res.status(500).json({
      message: "Failed to fetch loan applications",
      error: error.message,
    });
  }
};
// Get a single loan application by ID

export const getLoanApplicationsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    const applications = await LoanApplication.find({ userId }) // 🔍 server‑side filter
      .setOptions({ strictPopulate: false });

    res.status(200).json({
      success: true,
      message: "Applications fetched successfully",
      data: applications,
    });
    // console.log(applications);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch applications",
      error: err.message,
    });
  }
};

export const getLoanApplicationById = async (req, res) => {
  console.log("=== LOAN APPLICATION FETCH DEBUG ===");
  console.log("Method:", req.method);
  console.log("Params:", req.params);
  console.log("Body:", req.body);
  console.log("Query:", req.query);
  console.log("====================================");

  const id = req.params.id;

  try {
    console.log("Searching for ID:", id);
    console.log("ID type:", typeof id);
    console.log("ID length:", id.length);

    // Check if ID is valid ObjectId format
    if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
      console.log("Invalid ID format provided");
      return res.status(400).json({
        success: false,
        message:
          "Invalid ID format. Please provide a valid 24-character hexadecimal ID.",
        data: null,
        debug: {
          providedId: id,
          idType: typeof id,
          idLength: id?.length || 0,
        },
      });
    }

    // First, let's get some database stats for debugging
    const totalApplications = await LoanApplication.countDocuments();
    console.log("Total applications in database:", totalApplications);

    // If there are applications, get a sample to compare
    let sampleApplication = null;
    if (totalApplications > 0) {
      sampleApplication = await LoanApplication.findOne().select("_id");
      console.log("Sample application ID:", sampleApplication?._id);
    }

    // Try to find the specific application
    const application = await LoanApplication.findById(id)
      .populate("userId", "name email")
      .populate("loanDetails.loanType", "name")
      .populate("loanDetails.preferredBank", "name")
      .setOptions({ strictPopulate: false });

    console.log("Database result:", application ? "Found" : "Not found");
    console.log("Application ID:", application?._id);

    if (!application) {
      console.log("Application not found with ID:", id);

      // Try to find if there's a similar ID or if we can find by other fields
      const similarApplications = await LoanApplication.find({
        $or: [
          { leadId: id }, // Maybe it's a lead ID
          { userId: id }, // Maybe it's a user ID
          { "loanDetails.phone": { $regex: id, $options: "i" } }, // Maybe it's part of phone
          { "loanDetails.email": { $regex: id, $options: "i" } }, // Maybe it's part of email
        ],
      })
        .select(
          "_id loanDetails.fullName loanDetails.phone loanDetails.email leadId userId"
        )
        .limit(5);

      console.log("Similar applications found:", similarApplications.length);

      return res.status(404).json({
        success: false,
        message: "Loan application not found",
        data: null,
        debug: {
          searchedId: id,
          totalApplications,
          sampleApplicationId: sampleApplication?._id,
          similarApplications: similarApplications.map((app) => ({
            id: app._id,
            name: app.loanDetails?.fullName,
            phone: app.loanDetails?.phone,
            email: app.loanDetails?.email,
            leadId: app.leadId,
            userId: app.userId,
          })),
        },
        suggestions:
          similarApplications.length > 0
            ? "Found similar applications. Please check if you meant to use one of these IDs."
            : "No similar applications found. Please verify the ID is correct.",
      });
    }

    console.log("Successfully found application:", application._id);

    res.status(200).json({
      success: true,
      message: "Loan application fetched successfully",
      data: application,
      debug: {
        fetchedId: application._id,
        totalApplications,
        fetchTimestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Error fetching loan application:", error);

    // Handle specific MongoDB errors
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid ID format provided",
        data: null,
        error: {
          type: "CastError",
          message: error.message,
          path: error.path,
          value: error.value,
        },
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Validation error occurred",
        data: null,
        error: {
          type: "ValidationError",
          message: error.message,
          errors: error.errors,
        },
      });
    }

    // Generic error response
    res.status(500).json({
      success: false,
      message: "Internal server error while fetching loan application",
      data: null,
      error: {
        type: error.name || "UnknownError",
        message: error.message,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      },
      debug: {
        searchedId: id,
        timestamp: new Date().toISOString(),
      },
    });
  }
};

// PUT /api/loan-applications/user/:userId
export const updateLoanApplication = async (req, res) => {
  console.log("jfaskdf",req.body)
  const { userId } = req.params;

  try {
    /* 1. Empty body guard */
    if (!Object.keys(req.body).length) {
      return res.status(400).json({ message: "Empty request body" });
    }

    /* 2. Alternative approach: Use prefixes or separate objects */
    // Option 1: Use nested objects
    const { loanApplication, loanRequirement, ...directFields } = req.body;

    // Option 2: Define LoanRequirement fields for automatic separation
    const loanRequirementFieldNames = [
      "enq",
      "title",
      "firstName",
      "lastName",
      "email",
      "mobile",
      "panNo",
      "dateOfBirth",
      "employmentType",
      "requiredLoanAmount",
      "productType",
      "leadSource",
      "propertyFinalised",
      "propertyStatus",
      "propertyType",
      "propertyValue",
      "unitType",
      "propertyAddress",
      "propertyCity",
      "propertyState",
      "societyName",
      "reraNumber",
    ];

    /* 3. Separate fields automatically */
    const loanRequirementFields = {};
    const loanApplicationFields = {};

    // If using nested structure
    if (loanApplication) {
      Object.assign(loanApplicationFields, loanApplication);
    }
    if (loanRequirement) {
      Object.assign(loanRequirementFields, loanRequirement);
    }

    // If using direct fields, separate them
    Object.keys(directFields).forEach((key) => {
      if (loanRequirementFieldNames.includes(key)) {
        loanRequirementFields[key] = directFields[key];
      } else {
        loanApplicationFields[key] = directFields[key];
      }
    });

    /* 4. Update both models */
    const updates = [];

    // Update LoanApplication if there are fields for it
    if (Object.keys(loanApplicationFields).length > 0) {
      updates.push(
        LoanApplication.updateOne(
          { userId },
          { $set: loanApplicationFields },
          { runValidators: true }
        )
      );
    }

    // Update LoanRequirement if there are fields for it
    if (Object.keys(loanRequirementFields).length > 0) {
      updates.push(
        LoanRequirement.updateOne(
          { loanApllicationId: userId }, // Assuming userId maps to loanApllicationId
          { $set: loanRequirementFields },
          { runValidators: true }
        )
      );
    }

    // If no fields to update
    if (updates.length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update",
      });
    }

    /* 5. Execute all updates */
    const results = await Promise.all(updates);

    // Check if any documents were found and updated
    const loanAppResult =
      Object.keys(loanApplicationFields).length > 0 ? results[0] : null;
    const loanReqResult =
      Object.keys(loanRequirementFields).length > 0
        ? results[Object.keys(loanApplicationFields).length > 0 ? 1 : 0]
        : null;

    // Check if documents were found
    if (loanAppResult && loanAppResult.matchedCount === 0) {
      return res.status(404).json({
        message: "No loan application found for user",
      });
    }

    if (loanReqResult && loanReqResult.matchedCount === 0) {
      return res.status(404).json({
        message: "No loan requirement found for user",
      });
    }

    // Check if any modifications were made
    const totalModified =
      (loanAppResult?.modifiedCount || 0) + (loanReqResult?.modifiedCount || 0);

    if (totalModified === 0) {
      return res.status(200).json({
        message: "No fields were changed (data was identical)",
      });
    }

    /* 6. Return the refreshed documents */
    const [updatedLoanApp, updatedLoanReq] = await Promise.all([
      LoanApplication.findOne({ userId }),
      LoanRequirement.findOne({ loanApllicationId: userId }),
    ]);

    res.status(200).json({
      message: "Loan data updated successfully",
      data: {
        loanApplication: updatedLoanApp,
        loanRequirement: updatedLoanReq,
      },
      updateSummary: {
        loanApplicationModified: loanAppResult?.modifiedCount || 0,
        loanRequirementModified: loanReqResult?.modifiedCount || 0,
      },
    });
  } catch (err) {
    console.error("Update Loan Error:", err);
    res.status(400).json({
      message: "Failed to update loan data",
      error: err.message,
    });
  }
};

// Delete a loan application
// DELETE /api/loan-applications/delete-data/:userId
export const deleteLoanApplication = async (req, res) => {
  const { userId } = req.params;

  try {
    const deleted = await LoanApplication.findOneAndDelete({ userId });

    if (!deleted) {
      return res.status(404).json({ message: "No application found for user" });
    }

    res.status(200).json({ message: "Loan application deleted successfully" });
  } catch (err) {
    console.error("Delete Loan Error:", err);
    res.status(500).json({
      message: "Failed to delete loan application",
      error: err.message,
    });
  }
};

// Get loanApplicationId by MongoDB _id
export const getLoanApplicationByLoanRequirementId = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ID format
    if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: "Invalid MongoDB ID format" });
    }

    // Find LoanRequirement and populate loanApplicationId
    const loanRequirement = await LoanRequirement.findById(id)
      .populate("loanApllicationId") // Populate full LoanApplication document
      .exec();

    if (!loanRequirement || !loanRequirement.loanApllicationId) {
      return res.status(404).json({ message: "Loan application not found" });
    }

    res.status(200).json({
      success: true,
      message: "Loan Application fetched successfully",
      loanApplication: loanRequirement.loanApllicationId,
    });
  } catch (error) {
    console.error("Error fetching loan application:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};
