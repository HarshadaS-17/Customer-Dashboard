
// import mongoose from "mongoose";

// // Sub-schemas
// const loanSchema = new mongoose.Schema(
//   {
//     loanType: { type: String, required: true, default: null },
//     bankName: { type: String, required: true },
//     outstandingAmount: { type: Number, required: true, min: 0 },
//     emi: { type: Number, required: true, min: 0 },
//   },
//   { _id: false }
// );

// const creditCardSchema = new mongoose.Schema(
//   {
//     bankName: { type: String, required: true },
//     limit: { type: Number, min: 0 },
//     outstanding: { type: Number, min: 0 },
//   },
//   { _id: false }
// );

// const coApplicantSchema = new mongoose.Schema(
//   {
//     firstName: { type: String, required: true, trim: true },
//     lastName: { type: String, required: true, trim: true },
//     relation: {
//       type: String,
//       required: true,
//       enum: [
//         "spouse",
//         "father",
//         "mother",
//         "son",
//         "daughter",
//         "brother",
//         "sister",
//         "other",
//       ],
//     },
//     email: { type: String, required: true, trim: true, lowercase: true },
//     phone: { type: String, required: true },
//     dateOfBirth: { type: Date, required: true },
//     panNo: { type: String, required: true, uppercase: true },
//     aadharNumber: { type: String, required: true },
//     occupation: { type: String, trim: true },
//     monthlyIncome: { type: Number, min: 0 },
//     existingLoans: [loanSchema],
//     totalMonthlyEmi: { type: Number, default: 0, min: 0 },
   
//   },
//   { _id: true }
// );

// const employmentDetailsSchema = new mongoose.Schema(
//   {
//     employmentType: { type: String },

//     // Salaried Fields
//     employerName: { type: String },
//     designation: { type: String },
//     natureOfEmployer: {
//       type: String,
//       enum: [
//         "government",
//         "private_limited",
//         "public_limited",
//         "partnership",
//         "proprietorship",
//         "llp",
//         "other",
//       ],
//       default: null, // Changed from empty string
//     },
//     typeOfIndustry: {
//       type: String,
//       enum: [
//         "it",
//         "finance",
//         "healthcare",
//         "education",
//         "manufacturing",
//         "retail",
//         "hospitality",
//         "other",
//       ],
//       default: null, // Changed from empty string
//     },
//     monthlyGrossSalary: { type: Number, min: 0, default: 0 },
//     monthlyNetSalary: { type: Number, min: 0, default: 0 },
//     totalWorkExperience: { type: Number, min: 0, default: 0 },
//     currentEmployment: { type: Number, min: 0, default: 0 },
//     dateOfJoiningCurrent: { type: String, default: "" },
//     officialEmailId: { type: String, default: "" },
//     salaryAccountBankName: { type: String, default: "" },
//     previousEmployerDetails: { type: String, default: "" },

//     // Business
//     businessName: { type: String },
//     nameOfBusiness: { type: String },
//     constitutionType: {
//       type: String,
//       enum: [
//         "proprietorship",
//         "partnership",
//         "llp",
//         "private_limited",
//         "public_limited",
//         "other",
//       ],
//       default: null, // Changed from empty string
//     },
//     industryType: {
//       type: String,
//       enum: [
//         "manufacturing",
//         "trading",
//         "services",
//         "retail",
//         "construction",
//         "agriculture",
//         "other",
//       ],
//       default: null, // Changed from empty string
//     },
//     businessStartDate: { type: String },
//     yearsInBusiness: { type: mongoose.Schema.Types.Mixed },
//     annualTurnover: { type: mongoose.Schema.Types.Mixed },
//     netProfit: { type: mongoose.Schema.Types.Mixed },
//     businessAddress: { type: String },
//     businessWebsite: { type: String },
//     gstNumber: { type: String },
//     officeOwnershipType: {
//       type: String,
//       enum: ["owned", "rented", "leased", "co-working", "other"],
//       default: null, // Changed from empty string
//     },

//     // Professionals
//     professionType: {
//       type: String,
//       enum: [
//         "doctor",
//         "lawyer",
//         "architect",
//         "chartered_accountant",
//         "consultant",
//         "engineer",
//         "artist",
//         "other",
//       ],
//       default: null, // Changed from empty string
//     },
//     specialization: { type: String },
//     yearsInPractice: { type: mongoose.Schema.Types.Mixed },
//     qualificationDegree: { type: String },
//     registrationNumber: { type: String },
//     professionalBodyRegisteredWith: {
//       type: String,
//       enum: [
//         "bar_council_of_india",
//         "indian_medical_association",
//         "institute_of_ca_of_india",
//         "council_of_architecture",
//         "other",
//       ],
//       default: null, // Changed from empty string
//     },
//     practiceStartDate: { type: String },
//     annualGrossIncome: { type: mongoose.Schema.Types.Mixed },
//     netIncome: { type: mongoose.Schema.Types.Mixed },
//     clinicOfficeAddress: { type: String },
//   },
//   { _id: false }
// );

// const financialDetailsSchema = new mongoose.Schema(
//   {
//     bankName: { type: String, trim: true },
//     accountNumber: { type: String, trim: true },
//     ifscCode: { type: String, trim: true },
//     accountType: {
//       type: String,
//       enum: ["savings", "current", "salary"],
//     },
//     existingLoans: [loanSchema],
//     creditCards: [creditCardSchema],
//     monthlyExpenses: { type: Number, min: 0 },
//     assets: { type: Number, min: 0 },
//   },
//   { _id: false }
// );

// const loanDetailsSchema = new mongoose.Schema({
//   loanType: { type: String, required: true },
//   loanAmount: { type: Number, required: true, min: 0 },
//   tenure: { type: Number, default: "", min: 1, max: 30 },
//   preferredBank: [{ type: String, required: true }],
//   preferredBranch: [{ type: String, required: true }],
//   title: {
//     type: String,
//     enum: ["Mr", "Mrs", "Ms", "Miss", "Dr", "Prof", "Other"],
//   },
//   fullName: { type: String, required: true, trim: true },
//   email: { type: String, required: true, trim: true, lowercase: true },
//   mobile: { type: String, required: true },
//   alternatePhone: { type: String, required: true },
//   dateOfBirth: { type: Date, required: true },
//   gender: {
//     type: String,
//     required: true,
//     enum: ["male", "female", "other"],
//   },
//   maritalStatus: {
//     type: String,
//     required: true,
//     enum: ["single", "married", "divorced", "widowed"],
//   },
//   nationality: {
//     type: String,
//     required: true,
//     enum: ["Indian", "Other"],
//   },
//   currentAddress: { type: String, required: true, trim: true },
//   currentCity: { type: String, required: true },
//   currentState: { type: String, required: true },
//   currentPincode: { type: String, required: true },
//   permanentAddress: { type: String, required: true, trim: true },
//   permanentCity: { type: String, required: true },
//   permanentState: { type: String, required: true },
//   permanentPincode: { type: String, required: true },
//   panNo: { type: String, required: true, uppercase: true },
//   aadharNumber: { type: String, required: true },
//    propertyValue: {
//       type: String,
//       default: 0,
//     },
// });

// // ✅ MAIN SCHEMA
// const loanApplicationSchema = new mongoose.Schema(
//   {
//     userId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "LoanRequirement",
//       default: null,
//     },
//     loanDetails: { type: loanDetailsSchema, required: true },
//     employmentDetails: { type: employmentDetailsSchema, required: true },
//     financialDetails: { type: financialDetailsSchema, required: true },
//     coApplicants: [coApplicantSchema],
//     status: {
//       type: String,
//       enum: ["pending", "under-review", "approved", "rejected", "disbursed"],
//       default: "pending",
//     },
//   },
//   { timestamps: true }
// );

// // ✅ ENUM FIX: convert "" to undefined for validation
// loanApplicationSchema.pre("validate", function (next) {
//   const emp = this.employmentDetails;

//   if (emp) {
//     const cleanFields = [
//       "constitutionType",
//       "industryType",
//       "officeOwnershipType",
//       "professionType",
//       "professionalBodyRegisteredWith",
//       "typeOfIndustry",
//     ];

//     cleanFields.forEach((field) => {
//       if (emp[field] === "") {
//         emp[field] = undefined;
//       }
//     });
//   }

//   next();
// });

// const LoanApplication = mongoose.model(
//   "LoanApplication",
//   loanApplicationSchema
// );
// export default LoanApplication;





import mongoose from "mongoose";

// Sub-schemas
const loanSchema = new mongoose.Schema(
  {
    loanType: { type: String, required: true, default: null },
    bankName: { type: String, required: true },
    outstandingAmount: { type: Number, required: true, min: 0 },
    emi: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const creditCardSchema = new mongoose.Schema(
  {
    bankName: { type: String, required: true },
    limit: { type: Number, min: 0 },
    outstanding: { type: Number, min: 0 },
  },
  { _id: false }
);

const coApplicantSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    relation: {
      type: String,
      required: true,
      enum: [
        "spouse",
        "father",
        "mother",
        "son",
        "daughter",
        "brother",
        "sister",
        "other",
      ],
    },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true },
    dateOfBirth: { type: Date, required: true },
    panNo: { type: String, required: true, uppercase: true },
    aadharNumber: { type: String, required: true },
    occupation: { type: String, trim: true },
    monthlyIncome: { type: Number, min: 0 },
    existingLoans: [loanSchema],
    totalMonthlyEmi: { type: Number, default: 0, min: 0 },
   
  },
  { _id: true }
);

const employmentDetailsSchema = new mongoose.Schema(
  {
    employmentType: { type: String },

    // Salaried Fields
    employerName: { type: String },
    designation: { type: String },
    natureOfEmployer: {
      type: String,
      enum: [
        "government",
        "private_limited",
        "public_limited",
        "partnership",
        "proprietorship",
        "llp",
        "other",
      ],
      default: null, // Changed from empty string
    },
    typeOfIndustry: {
      type: String,
      enum: [
        "it",
        "finance",
        "healthcare",
        "education",
        "manufacturing",
        "retail",
        "hospitality",
        "other",
      ],
      default: null, // Changed from empty string
    },
    monthlyGrossSalary: { type: Number, min: 0, default: 0 },
    monthlyNetSalary: { type: Number, min: 0, default: 0 },
    totalWorkExperience: { type: Number, min: 0, default: 0 },
    currentEmployment: { type: Number, min: 0, default: 0 },
    dateOfJoiningCurrent: { type: String, default: "" },
    officialEmailId: { type: String, default: "" },
    salaryAccountBankName: { type: String, default: "" },
    previousEmployerDetails: { type: String, default: "" },

    // Business
    businessName: { type: String },
    nameOfBusiness: { type: String },
    constitutionType: {
      type: String,
      enum: [
        "proprietorship",
        "partnership",
        "llp",
        "private_limited",
        "public_limited",
        "other",
      ],
      default: null, // Changed from empty string
    },
    industryType: {
      type: String,
      enum: [
        "manufacturing",
        "trading",
        "services",
        "retail",
        "construction",
        "agriculture",
        "other",
      ],
      default: null, // Changed from empty string
    },
    businessStartDate: { type: String },
    yearsInBusiness: { type: mongoose.Schema.Types.Mixed },
    annualTurnover: { type: mongoose.Schema.Types.Mixed },
    netProfit: { type: mongoose.Schema.Types.Mixed },
    businessAddress: { type: String },
    businessWebsite: { type: String },
    gstNumber: { type: String },
    officeOwnershipType: {
      type: String,
      enum: ["owned", "rented", "leased", "co-working", "other"],
      default: null, // Changed from empty string
    },

    // Professionals
    professionType: {
      type: String,
      enum: [
        "doctor",
        "lawyer",
        "architect",
        "chartered_accountant",
        "consultant",
        "engineer",
        "artist",
        "other",
      ],
      default: null, // Changed from empty string
    },
    specialization: { type: String },
    yearsInPractice: { type: mongoose.Schema.Types.Mixed },
    qualificationDegree: { type: String },
    registrationNumber: { type: String },
    professionalBodyRegisteredWith: {
      type: String,
      enum: [
        "bar_council_of_india",
        "indian_medical_association",
        "institute_of_ca_of_india",
        "council_of_architecture",
        "other",
      ],
      default: null, // Changed from empty string
    },
    practiceStartDate: { type: String },
    annualGrossIncome: { type: mongoose.Schema.Types.Mixed },
    netIncome: { type: mongoose.Schema.Types.Mixed },
    clinicOfficeAddress: { type: String },
  },
  { _id: false }
);

const financialDetailsSchema = new mongoose.Schema(
  {
    bankName: { type: String, trim: true },
    accountNumber: { type: String, trim: true },
    ifscCode: { type: String, trim: true },
    accountType: {
      type: String,
      enum: ["savings", "current", "salary"],
    },
    existingLoans: [loanSchema],
    creditCards: [creditCardSchema],
    monthlyExpenses: { type: Number, min: 0 },
    assets: { type: Number, min: 0 },
  },
  { _id: false }
);

// ✅ FIXED LOAN DETAILS SCHEMA
const loanDetailsSchema = new mongoose.Schema({
  loanType: { type: String, required: true },
  loanAmount: { type: Number, required: true, min: 0 },
  tenure: { type: Number, default: "", min: 1, max: 30 },
  preferredBank: [{ type: String, required: true }],
  preferredBranch: [{ type: String, required: true }],
  title: {
    type: String,
    enum: ["Mr", "Mrs", "Ms", "Miss", "Dr", "Prof", "Other"],
  },
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  mobile: { type: String, required: true },
  // ✅ FIX: Password field properly defined
  password: { 
    type: String, 
    required: true // Allow it to be optional initially
  },
  alternatePhone: { type: String, required: true },
  dateOfBirth: { type: Date, required: true },
  gender: {
    type: String,
    required: true,
    enum: ["male", "female", "other"],
  },
  maritalStatus: {
    type: String,
    required: true,
    enum: ["single", "married", "divorced", "widowed"],
  },
  nationality: {
    type: String,
    required: true,
    enum: ["Indian", "Other"],
  },
  currentAddress: { type: String, required: true, trim: true },
  currentCity: { type: String, required: true },
  currentState: { type: String, required: true },
  currentPincode: { type: String, required: true },
  permanentAddress: { type: String, required: true, trim: true },
  permanentCity: { type: String, required: true },
  permanentState: { type: String, required: true },
  permanentPincode: { type: String, required: true },
  panNo: { type: String, required: true, uppercase: true },
  aadharNumber: { type: String, required: true },
  propertyValue: {
    type: String,
    default: 0,
  },
});

// ✅ MAIN SCHEMA
const loanApplicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LoanRequirement",
      default: null,
    },
    loanDetails: { type: loanDetailsSchema, required: true },
    employmentDetails: { type: employmentDetailsSchema, required: true },
    financialDetails: { type: financialDetailsSchema, required: true },
    coApplicants: [coApplicantSchema],
    status: {
      type: String,
      enum: ["pending", "under-review", "approved", "rejected", "disbursed"],
      default: "pending",
    },
  },
  { timestamps: true }
);

// ✅ ENUM FIX: convert "" to undefined for validation
loanApplicationSchema.pre("validate", function (next) {
  const emp = this.employmentDetails;

  if (emp) {
    const cleanFields = [
      "constitutionType",
      "industryType",
      "officeOwnershipType",
      "professionType",
      "professionalBodyRegisteredWith",
      "typeOfIndustry",
    ];

    cleanFields.forEach((field) => {
      if (emp[field] === "") {
        emp[field] = undefined;
      }
    });
  }

  next();
});

const LoanApplication = mongoose.model(
  "LoanApplication",
  loanApplicationSchema
);
export default LoanApplication;
