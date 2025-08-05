
// // const calculateLoanEligibility = (userInput) => {
// //   console.log("✅ Starting Loan Eligibility Calculation...");
// //   console.log("📥 Received user input:", userInput);

// //   const {
// //     dateOfBirth,
// //     employmentType,
// //     natureOfEmployer,
// //     loanType,
// //     cibilScore,
// //     loanRequired,
// //     monthlyNetSalary = 0,
// //     annualTurnover = 0,
// //     netProfit = 0,
// //     netAnnualIncome = 0,
// //     existingEMIs = 0,
// //     proposedEMI = 0,
// //     propertyValue = 0,
// //     bankData = [],
// //     criteriaData = {},
// //     netIncome = 0,
// //     annualGrossIncome = 0,
// //   } = userInput;

// //   const normalize = (str) => str?.toLowerCase().replace(/\s+/g, "") || "";

// //   const employmentMap = {
// //     salaried: "salaried",
// //     selfemployedbusiness: "self-employedbusiness",
// //     selfemployedbussiness: "self-employedbusiness",
// //     "self-employedbusiness": "self-employedbusiness",
// //     "self-employedbussiness": "self-employedbusiness",
// //     selfemployedprofessional: "self-employedprofessional",
// //     "self-employedprofessional": "self-employedprofessional",
// //   };

// //   const empTypeRaw = normalize(employmentType);
// //   const empType = employmentMap[empTypeRaw] || empTypeRaw;
// //   const targetLoan = normalize(loanType);

// //   const today = new Date();
// //   const birthDate = new Date(dateOfBirth);
// //   let age = today.getFullYear() - birthDate.getFullYear();
// //   const monthDiff = today.getMonth() - birthDate.getMonth();
// //   if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
// //     age--;
// //   }

// //   if (age < 18) {
// //     return { status: "Not Eligible", reason: "Minimum age is 18 years" };
// //   }

// //   const maxAge = empType === "salaried"
// //     ? normalize(natureOfEmployer) === "government" ? 65 : 60
// //     : 65;

// //   const remainingYears = maxAge - age;
// //   if (remainingYears <= 0) {
// //     return {
// //       status: "Not Eligible",
// //       reason: "Age exceeds maximum tenure eligibility",
// //     };
// //   }

// //   const tenureYears = Math.min(remainingYears, 30);
// //   const tenureMonths = tenureYears * 12;

// //   const salary = parseFloat(monthlyNetSalary) || 0;
// //   const turnover = parseFloat(annualTurnover) || 0;
// //   const profit = parseFloat(netProfit) || 0;
// //   const annualIncome = parseFloat(netAnnualIncome) || 0;

// //   let income = 0;
// //   switch (empType) {
// //     case "salaried":
// //       income = salary;
// //       break;
// //     case "self-employedbusiness":
// //       income = profit > 0 ? profit / 12 : turnover / 12;
// //       break;
// //     case "self-employedprofessional":
// //       income = netIncome ? parseFloat(netIncome) : annualGrossIncome / 12;
// //       break;
// //     default:
// //       income = turnover / 12;
// //   }

// //   const totalObligation = existingEMIs + proposedEMI;
// //   const foirActual = income > 0 ? (totalObligation / income) * 100 : 0;

// //   const preferredBanks = [];
// //   const otherEligibleBanks = [];
// //   const notEligibleBanks = [];

// //   bankData.forEach((bank) => {
// //     const matchedProducts = bank.activeProducts.filter(
// //       (p) => normalize(p.productName) === targetLoan
// //     );

// //     matchedProducts.forEach((product) => {
// //       const criteriaList = criteriaData[bank._id]?.[product.productId] || [];
// //       const reasons = [];

// //       const cibilRule = criteriaList.find(
// //         (c) => c.type === "Cibil Score" && cibilScore >= c.rangeStart && cibilScore <= c.rangeEnd
// //       );

// //       if (!cibilRule) {
// //         reasons.push("CIBIL score not in bank range");
// //         notEligibleBanks.push({
// //           bankName: bank.name,
// //           product: product.productName,
// //           reasons,
// //         });
// //         return;
// //       }

// //       const interestMin = cibilRule.salariedValue;     // Min interest from salariedValue
// //       const interestMax = cibilRule.nonSalariedValue;  // Max interest from nonSalariedValue

// //       if (!interestMin || !interestMax) {
// //         reasons.push("Interest rate not defined for CIBIL score range");
// //         notEligibleBanks.push({
// //           bankName: bank.name,
// //           product: product.productName,
// //           reasons,
// //         });
// //         return;
// //       }

// //       const monthlyRate = interestMax / 12 / 100;

// //       const foirRule = criteriaList.find(
// //         (c) => c.type === "FOIR" && income >= c.rangeStart && income <= c.rangeEnd
// //       );

// //       if (!foirRule) {
// //         reasons.push(`FOIR rule missing for income range (${income})`);
// //         notEligibleBanks.push({
// //           bankName: bank.name,
// //           product: product.productName,
// //           reasons,
// //         });
// //         return;
// //       }

// //       const foirPercent = empType === "salaried" 
// //         ? foirRule.salariedValue 
// //         : foirRule.nonSalariedValue;

// //       const maxEMI = income * (foirPercent / 100) - existingEMIs;
// //       const loanByFOIR = calculateLoanFromEMI(maxEMI, monthlyRate, tenureMonths);

// //       let eligibleAmount = loanByFOIR;

// //       if (propertyValue > 0) {
// //         const ltvRule = criteriaList.find(
// //           (c) => c.type === "LTV" && propertyValue >= c.rangeStart && propertyValue <= c.rangeEnd
// //         );
// //         if (!ltvRule) {
// //           reasons.push("LTV rule missing for property value");
// //           notEligibleBanks.push({
// //             bankName: bank.name,
// //             product: product.productName,
// //             reasons,
// //           });
// //           return;
// //         }

// //         const ltvPercent = empType === "salaried"
// //           ? ltvRule.salariedValue
// //           : ltvRule.nonSalariedValue;

// //         const loanByLTV = propertyValue * (ltvPercent / 100);
// //         eligibleAmount = Math.min(loanByFOIR, loanByLTV, loanRequired);
// //       } else {
// //         eligibleAmount = Math.min(loanByFOIR, loanRequired);
// //       }

// //       const bankInfo = {
// //         bankName: bank.name,
// //         product: product.productName,
// //         eligibleAmount: Math.round(eligibleAmount),
// //         formattedEligibleAmount: `₹${Math.round(eligibleAmount).toLocaleString("en-IN")}`,
// //         foirLimit: `${foirPercent}%`,
// //         interestRate: `${interestMin}% - ${interestMax}%`,
// //         maxTenure: `${tenureYears} years`,
// //         tenureMonths,
// //         isPreferred: bank.isPreferred || false
// //       };

// //       if (bankInfo.isPreferred) {
// //         preferredBanks.push(bankInfo);
// //       } else {
// //         otherEligibleBanks.push(bankInfo);
// //       }
// //     });
// //   });

// //   preferredBanks.sort((a, b) => b.eligibleAmount - a.eligibleAmount);
// //   otherEligibleBanks.sort((a, b) => b.eligibleAmount - a.eligibleAmount);

// //   let status = "Not Eligible";
// //   let message = "No banks match eligibility";

// //   if (preferredBanks.length > 0 || otherEligibleBanks.length > 0) {
// //     status = "Eligible";
// //     message = preferredBanks.length > 0
// //       ? "Preferred banks are offering loan"
// //       : "Preferred bank is not offering this type of loan.";
// //   }

// //   return {
// //     status,
// //     message,
// //     preferredBanks,
// //     otherEligibleBanks,
// //     notEligibleBanks,
// //     foirActual: `${foirActual.toFixed(2)}%`,
// //     maxTenure: `${tenureYears} years`,
// //     userInputs: userInput,
// //   };
// // };

// // function calculateLoanFromEMI(emi, monthlyRate, tenureMonths) {
// //   if (monthlyRate === 0) return emi * tenureMonths;
// //   return emi * ((Math.pow(1 + monthlyRate, tenureMonths) - 1) /
// //     (monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)));
// // }

// // export default calculateLoanEligibility;

// const calculateLoanEligibility = (userInput) => {
//   console.log("✅ Starting Loan Eligibility Calculation...");
//   console.log("📥 Received user input:", userInput);

//   const {
//     dateOfBirth,
//     employmentType,
//     natureOfEmployer,
//     loanType,
//     cibilScore,
//     monthlyNetSalary = 0,
//     annualTurnover = 0,
//     netProfit = 0,
//     netAnnualIncome = 0,
//     existingEMIs = 0,
//     propertyValue = 0,
//     bankData = [],
//     criteriaData = {},
//     netIncome = 0,
//     annualGrossIncome = 0,
//   } = userInput;

//   // Normalize helper
//   const normalize = (str) => str?.toLowerCase().replace(/\s+/g, "") || "";

//   // Employment map
//   const employmentMap = {
//     salaried: "salaried",
//     selfemployedbusiness: "self-employedbusiness",
//     selfemployedbussiness: "self-employedbusiness",
//     "self-employedbusiness": "self-employedbusiness",
//     "self-employedbussiness": "self-employedbusiness",
//     selfemployedprofessional: "self-employedprofessional",
//     "self-employedprofessional": "self-employedprofessional",
//   };

//   const empTypeRaw = normalize(employmentType);
//   const empType = employmentMap[empTypeRaw] || empTypeRaw;
//   const targetLoan = normalize(loanType);

//   // Age calculation
//   const today = new Date();
//   const birthDate = new Date(dateOfBirth);
//   let age = today.getFullYear() - birthDate.getFullYear();
//   const monthDiff = today.getMonth() - birthDate.getMonth();
//   if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;

//   if (age < 18) return { status: "Not Eligible", reason: "Minimum age is 18 years" };

//   const maxAge = empType === "salaried"
//     ? normalize(natureOfEmployer) === "government" ? 65 : 60
//     : 65;

//   const remainingYears = maxAge - age;
//   if (remainingYears <= 0) {
//     return { status: "Not Eligible", reason: "Age exceeds maximum tenure eligibility" };
//   }

//   const tenureYears = Math.min(remainingYears, 30);
//   const tenureMonths = tenureYears * 12;

//   // Income calculation
//   let income = 0;
//   switch (empType) {
//     case "salaried":
//       income = parseFloat(monthlyNetSalary) || 0;
//       break;
//     case "self-employedbusiness":
//       income = netProfit > 0 ? netProfit / 12 : annualTurnover / 12;
//       break;
//     case "self-employedprofessional":
//       income = netIncome ? parseFloat(netIncome) : annualGrossIncome / 12;
//       break;
//     default:
//       income = annualTurnover / 12;
//   }

//   const totalObligation = existingEMIs;
//   const foirActual = income > 0 ? (totalObligation / income) * 100 : 0;

//   const preferredBanks = [];
//   const otherEligibleBanks = [];

//   // Loop through banks
//   bankData.forEach((bank) => {
//     const matchedProducts = bank.activeProducts.filter(
//       (p) => normalize(p.productName) === targetLoan
//     );

//     matchedProducts.forEach((product) => {
//       const criteriaList = criteriaData[bank._id]?.[product.productId] || [];
//       if (!criteriaList.length) return;

//       // CIBIL check
//       const cibilRule = criteriaList.find(
//         (c) => c.type === "Cibil Score" && cibilScore >= c.rangeStart && cibilScore <= c.rangeEnd
//       );
//       if (!cibilRule) return;

//       const interestRate = empType === "salaried"
//         ? parseFloat(cibilRule.salariedValue)
//         : parseFloat(cibilRule.nonSalariedValue);
//       if (!interestRate) return;

//       const monthlyRate = interestRate / 12 / 100;

//       // FOIR check
//       const foirRule = criteriaList.find(
//         (c) => c.type === "FOIR" && income >= c.rangeStart && income <= c.rangeEnd
//       );
//       if (!foirRule) return;

//       const foirPercent = empType === "salaried"
//         ? foirRule.salariedValue
//         : foirRule.nonSalariedValue;

//       const maxEMI = income * (foirPercent / 100) - existingEMIs;
//       if (maxEMI <= 0) return;

//       const loanByFOIR = calculateLoanFromEMI(maxEMI, monthlyRate, tenureMonths);
//       let eligibleAmount = loanByFOIR;

//       // LTV check if property provided
//       if (propertyValue > 0) {
//         const ltvRule = criteriaList.find(
//           (c) => c.type === "LTV" && propertyValue >= c.rangeStart && propertyValue <= c.rangeEnd
//         );
//         if (!ltvRule) return;

//         const ltvPercent = empType === "salaried"
//           ? ltvRule.salariedValue
//           : ltvRule.nonSalariedValue;

//         const loanByLTV = propertyValue * (ltvPercent / 100);
//         eligibleAmount = Math.min(loanByFOIR, loanByLTV);
//       }

//       if (eligibleAmount <= 0) return;

//       // Calculate EMI for eligible amount
//       const emiForEligible = calculateEMI(eligibleAmount, monthlyRate, tenureMonths);

//       const bankInfo = {
//         bankName: bank.name,
//         product: product.productName,
//         eligibleAmount: Math.round(eligibleAmount),
//         formattedEligibleAmount: `₹${Math.round(eligibleAmount).toLocaleString("en-IN")}`,
//         interestRate: `${interestRate}%`,
//         foirLimit: `${foirPercent}%`,
//         appliedFOIR: `${foirActual.toFixed(2)}%`,
//         emi: `₹${Math.round(emiForEligible).toLocaleString("en-IN")}`,
//         maxTenure: `${tenureYears} years`,
//         tenureMonths,
//         isPreferred: bank.isPreferred || false
//       };

//       if (bankInfo.isPreferred) {
//         preferredBanks.push(bankInfo);
//       } else {
//         otherEligibleBanks.push(bankInfo);
//       }
//     });
//   });

//   // Sort results
//   preferredBanks.sort((a, b) => b.eligibleAmount - a.eligibleAmount);
//   otherEligibleBanks.sort((a, b) => b.eligibleAmount - a.eligibleAmount);

//   let status = "Not Eligible";
//   let message = "No banks match eligibility";

//   if (preferredBanks.length > 0 || otherEligibleBanks.length > 0) {
//     status = "Eligible";
//     message = preferredBanks.length > 0
//       ? "Preferred banks are offering loan"
//       : "Other banks are offering loan";
//   }

//   return {
//     status,
//     message,
//     preferredBanks,
//     otherEligibleBanks,
//     foirActual: `${foirActual.toFixed(2)}%`,
//     maxTenure: `${tenureYears} years`,
//     userInputs: userInput,
//   };
// };

// // Helper: Calculate Loan from EMI
// function calculateLoanFromEMI(emi, monthlyRate, tenureMonths) {
//   if (monthlyRate === 0) return emi * tenureMonths;
//   return emi * ((Math.pow(1 + monthlyRate, tenureMonths) - 1) /
//     (monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)));
// }

// // Helper: Calculate EMI from Loan
// function calculateEMI(principal, monthlyRate, tenureMonths) {
//   if (monthlyRate === 0) return principal / tenureMonths;
//   return principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths) /
//     (Math.pow(1 + monthlyRate, tenureMonths) - 1);
// }

// export default calculateLoanEligibility;



const calculateLoanEligibility = (userInput) => {
  console.log("✅ Starting Loan Eligibility Calculation...");
  console.log("📥 Received user input:", userInput);

  const {
    dateOfBirth,
    employmentType,
    natureOfEmployer,
    loanType,
    cibilScore,
    monthlyNetSalary = 0,
    annualTurnover = 0,
    netProfit = 0,
    netAnnualIncome = 0,
    existingEMIs = 0,
    propertyValue = 0,
    bankData = [],
    criteriaData = {},
    netIncome = 0,
    annualGrossIncome = 0,
  } = userInput;

  // Normalize helper
  const normalize = (str) => str?.toLowerCase().replace(/\s+/g, "") || "";

  // Employment map
  const employmentMap = {
    salaried: "salaried",
    selfemployedbusiness: "self-employedbusiness",
    selfemployedbussiness: "self-employedbusiness",
    "self-employedbusiness": "self-employedbusiness",
    "self-employedbussiness": "self-employedbusiness",
    selfemployedprofessional: "self-employedprofessional",
    "self-employedprofessional": "self-employedprofessional",
  };

  const empTypeRaw = normalize(employmentType);
  const empType = employmentMap[empTypeRaw] || empTypeRaw;
  const targetLoan = normalize(loanType);

  // Age calculation
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;

  if (age < 18) return { status: "Not Eligible", reason: "Minimum age is 18 years" };

  const maxAge = empType === "salaried"
    ? normalize(natureOfEmployer) === "government" ? 65 : 60
    : 65;

  const remainingYears = maxAge - age;
  if (remainingYears <= 0) {
    return { status: "Not Eligible", reason: "Age exceeds maximum tenure eligibility" };
  }

  const tenureYears = Math.min(remainingYears, 30);
  const tenureMonths = tenureYears * 12;

  // Income calculation
  let income = 0;
  switch (empType) {
    case "salaried":
      income = parseFloat(monthlyNetSalary) || 0;
      break;
    case "self-employedbusiness":
      income = netProfit > 0 ? netProfit / 12 : annualTurnover / 12;
      break;
    case "self-employedprofessional":
      income = netIncome ? parseFloat(netIncome) : annualGrossIncome / 12;
      break;
    default:
      income = annualTurnover / 12;
  }

  const totalObligation = existingEMIs;
  const foirActual = income > 0 ? (totalObligation / income) * 100 : 0;

  const preferredBanks = [];
  const otherEligibleBanks = [];

  // Get preferred banks from userInput
  const preferredBankNames = userInput.preferredBank || [];
  console.log("🎯 Preferred bank names from input:", preferredBankNames);

  // Loop through banks
  bankData.forEach((bank) => {
    // Check if this bank is in preferred list
    const isPreferredBank = preferredBankNames.includes(bank.name);
    console.log(`🏦 Processing bank: ${bank.name}, isPreferred: ${isPreferredBank}`);
    
    const matchedProducts = bank.activeProducts.filter(
      (p) => normalize(p.productName) === targetLoan
    );

    matchedProducts.forEach((product) => {
      const criteriaList = criteriaData[bank._id]?.[product.productId] || [];
      if (!criteriaList.length) return;

      // CIBIL check
      const cibilRule = criteriaList.find(
        (c) => c.type === "Cibil Score" && cibilScore >= c.rangeStart && cibilScore <= c.rangeEnd
      );
      if (!cibilRule) return;

      const interestRate = empType === "salaried"
        ? parseFloat(cibilRule.salariedValue)
        : parseFloat(cibilRule.nonSalariedValue);
      if (!interestRate) return;

      const monthlyRate = interestRate / 12 / 100;

      // FOIR check
      const foirRule = criteriaList.find(
        (c) => c.type === "FOIR" && income >= c.rangeStart && income <= c.rangeEnd
      );
      if (!foirRule) return;

      const foirPercent = empType === "salaried"
        ? foirRule.salariedValue
        : foirRule.nonSalariedValue;

      const maxEMI = income * (foirPercent / 100) - existingEMIs;
      if (maxEMI <= 0) return;

      const loanByFOIR = calculateLoanFromEMI(maxEMI, monthlyRate, tenureMonths);
      let eligibleAmount = loanByFOIR;
      let ltvPercent = null;
      let ltvApplied = "N/A";

      // LTV check if property provided
      if (propertyValue > 0) {
        const ltvRule = criteriaList.find(
          (c) => c.type === "LTV" && propertyValue >= c.rangeStart && propertyValue <= c.rangeEnd
        );
        if (!ltvRule) return;

        ltvPercent = empType === "salaried"
          ? ltvRule.salariedValue
          : ltvRule.nonSalariedValue;

        const loanByLTV = propertyValue * (ltvPercent / 100);
        eligibleAmount = Math.min(loanByFOIR, loanByLTV);
        ltvApplied = `${ltvPercent}%`;
      }

      if (eligibleAmount <= 0) return;

      // Calculate EMI for eligible amount
      const emiForEligible = calculateEMI(eligibleAmount, monthlyRate, tenureMonths);

      const bankInfo = {
        bankName: bank.name,
        product: product.productName,
        eligibleAmount: Math.round(eligibleAmount),
        formattedEligibleAmount: `₹${Math.round(eligibleAmount).toLocaleString("en-IN")}`,
        interestRate: `${interestRate}%`,
        foirLimit: `${foirPercent}%`,
        ltvLimit: ltvApplied,
        appliedFOIR: `${foirActual.toFixed(2)}%`,
        emi: `₹${Math.round(emiForEligible).toLocaleString("en-IN")}`,
        maxTenure: `${tenureYears} years`,
        tenureMonths,
        isPreferred: isPreferredBank
      };

      // Debug: Log where bank is being categorized
      console.log(`📊 Bank ${bank.name} - isPreferred: ${isPreferredBank}, going to: ${isPreferredBank ? 'preferredBanks' : 'otherEligibleBanks'}`);

      if (isPreferredBank) {
        preferredBanks.push(bankInfo);
      } else {
        otherEligibleBanks.push(bankInfo);
      }
    });
  });

  // Sort results
  preferredBanks.sort((a, b) => b.eligibleAmount - a.eligibleAmount);
  otherEligibleBanks.sort((a, b) => b.eligibleAmount - a.eligibleAmount);

  let status = "Not Eligible";
  let message = "No banks match eligibility";

  if (preferredBanks.length > 0 || otherEligibleBanks.length > 0) {
    status = "Eligible";
    message = preferredBanks.length > 0
      ? "Preferred banks are offering loan"
      : "Other banks are offering loan";
  }

  // Debug: Log final results
  console.log(`🎯 Final Results - Preferred: ${preferredBanks.length}, Other: ${otherEligibleBanks.length}`);
  console.log("Preferred Banks:", preferredBanks.map(b => b.bankName));
  console.log("Other Banks:", otherEligibleBanks.map(b => b.bankName));

  return {
    status,
    message,
    preferredBanks,
    otherEligibleBanks,
    foirActual: `${foirActual.toFixed(2)}%`,
    maxTenure: `${tenureYears} years`,
    userInputs: userInput,
  };
};

// Helper: Calculate Loan from EMI
function calculateLoanFromEMI(emi, monthlyRate, tenureMonths) {
  if (monthlyRate === 0) return emi * tenureMonths;
  return emi * ((Math.pow(1 + monthlyRate, tenureMonths) - 1) /
    (monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)));
}

// Helper: Calculate EMI from Loan
function calculateEMI(principal, monthlyRate, tenureMonths) {
  if (monthlyRate === 0) return principal / tenureMonths;
  return principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths) /
    (Math.pow(1 + monthlyRate, tenureMonths) - 1);
}

export default calculateLoanEligibility;