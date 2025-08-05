
// const calculateLoanEligibilitySimplified = ({
//   cibilScore ,
//   loanType,
//   applicant,
//   coApplicants = [],
//   bankData = [],
//   criteriaData = {},
// }) => {
//   console.log("📥 Simplified Loan Eligibility Input Received");

//   const normalize = (str) => str?.toLowerCase().replace(/\s+/g, "") || "";

//   const employmentMap = {
//     salaried: "salaried",
//     selfemployedbusiness: "self-employedbusiness",
//     "self-employedbusiness": "self-employedbusiness",
//     selfemployedprofessional: "self-employedprofessional",
//     "self-employedprofessional": "self-employedprofessional",
//   };

//   const applicantDob = new Date(applicant.dateOfBirth);
//   const empTypeRaw = normalize(applicant.employmentType);
//   const empType = employmentMap[empTypeRaw] || empTypeRaw;
//   const targetLoan = normalize(loanType);
//   const today = new Date();

//   let age = today.getFullYear() - applicantDob.getFullYear();
//   const m = today.getMonth() - applicantDob.getMonth();
//   if (m < 0 || (m === 0 && today.getDate() < applicantDob.getDate())) age--;

//   if (age < 18) return { status: "Not Eligible", reason: "Applicant must be at least 18 years old" };

//   const maxAge = empType === "salaried" ? 60 : 65;
//   const remainingYears = maxAge - age;
//   if (remainingYears <= 0) return { status: "Not Eligible", reason: "Age exceeds maximum limit" };

//   const totalNetIncome =
//     (parseFloat(applicant.monthlyNetSalary) || 0) +
//     (parseFloat(applicant.otherIncome) || 0) +
//     coApplicants.reduce(
//       (sum, co) =>
//         sum +
//         (parseFloat(co.monthlyNetSalary) || 0) +
//         (parseFloat(co.otherIncome) || 0),
//       0
//     );

//   const totalEMIs =
//     (parseFloat(applicant.existingEMIs) || 0) +
//     coApplicants.reduce((sum, co) => sum + (parseFloat(co.existingEMIs) || 0), 0);

//   const foirActual = totalNetIncome > 0 ? (totalEMIs / totalNetIncome) * 100 : 0;

//   console.log("💰 Financial Summary:");
//   console.log(`Total Net Income: ₹${totalNetIncome.toLocaleString("en-IN")}`);
//   console.log(`Total Existing EMIs: ₹${totalEMIs.toLocaleString("en-IN")}`);
//   console.log(`Current FOIR: ${foirActual.toFixed(2)}%`);

//   const eligibleBanks = [];

//   bankData.forEach((bank) => {
//     console.log(`\n🏦 Processing Bank: ${bank.name}`);
    
//     const matchedProducts = bank.activeProducts.filter(
//       (p) => normalize(p.productName) === targetLoan
//     );

//     if (matchedProducts.length === 0) {
//       console.log(`❌ No matching products found for loan type: ${loanType}`);
//       return;
//     }

//     matchedProducts.forEach((product) => {
//       console.log(`📋 Product: ${product.productName}`);
      
//       const criteriaList = criteriaData[bank._id]?.[product.productId] || [];
//       if (!criteriaList.length) {
//         console.log(`❌ No criteria found for this product`);
//         return;
//       }

//       const cibilRule = criteriaList.find(
//         (c) =>
//           c.type === "Cibil Score" &&
//           cibilScore >= c.rangeStart &&
//           cibilScore <= c.rangeEnd
//       );
//       if (!cibilRule) {
//         console.log(`❌ CIBIL Score ${cibilScore} doesn't match any criteria range`);
//         return;
//       }

//       const interestRate =
//         empType === "salaried"
//           ? parseFloat(cibilRule.salariedValue)
//           : parseFloat(cibilRule.nonSalariedValue);
//       if (!interestRate) {
//         console.log(`❌ No interest rate found for employment type: ${empType}`);
//         return;
//       }

//       console.log(`✅ Interest Rate: ${interestRate}% (${empType})`);

//       const monthlyRate = interestRate / 12 / 100;

//       const foirRule = criteriaList.find(
//         (c) =>
//           c.type === "FOIR" &&
//           totalNetIncome >= c.rangeStart &&
//           totalNetIncome <= c.rangeEnd
//       );
//       if (!foirRule) {
//         console.log(`❌ Income ₹${totalNetIncome.toLocaleString("en-IN")} doesn't match any FOIR criteria range`);
//         return;
//       }

//       const foirPercent =
//         empType === "salaried"
//           ? foirRule.salariedValue
//           : foirRule.nonSalariedValue;

//       // 🔥 FOIR Console Logging for each bank
//       console.log(`📊 FOIR Details for ${bank.name}:`);
//       console.log(`   - FOIR Range: ₹${foirRule.rangeStart.toLocaleString("en-IN")} - ₹${foirRule.rangeEnd.toLocaleString("en-IN")}`);
//       console.log(`   - Bank's FOIR Limit: ${foirPercent}% (${empType})`);
//       console.log(`   - Applicant's Current FOIR: ${foirActual.toFixed(2)}%`);
//       console.log(`   - Available FOIR Buffer: ${(foirPercent - foirActual).toFixed(2)}%`);

//       const maxEMI = totalNetIncome * (foirPercent / 100) - totalEMIs;
      
//       console.log(`   - Max EMI Capacity: ₹${Math.round(maxEMI).toLocaleString("en-IN")}`);
      
//       if (maxEMI <= 0) {
//         console.log(`❌ No EMI capacity available (Max EMI: ₹${Math.round(maxEMI)})`);
//         return;
//       }

//       // ✅ Get bank's max allowed tenure for the product
//       const bankMaxTenureYears = product.maxTenureYears || 30;

//       // ✅ Final tenure = min of age limit and bank limit
//       const finalTenureYears = Math.min(remainingYears, bankMaxTenureYears);
//       const tenureMonths = finalTenureYears * 12;

//       console.log(`   - Max Tenure: ${finalTenureYears} years (${tenureMonths} months)`);

//       const eligibleAmount = calculateLoanFromEMI(
//         maxEMI,
//         monthlyRate,
//         tenureMonths
//       );
//       const emiForEligible = calculateEMI(
//         eligibleAmount,
//         monthlyRate,
//         tenureMonths
//       );

//       console.log(`✅ ELIGIBLE: ₹${Math.round(eligibleAmount).toLocaleString("en-IN")} @ ${interestRate}%`);
//       console.log(`   - EMI: ₹${Math.round(emiForEligible).toLocaleString("en-IN")}`);
//       console.log(`   - Tenure: ${finalTenureYears} years`);

//       eligibleBanks.push({
//         bankName: bank.name,
//         product: product.productName,
//         eligibleAmount: Math.round(eligibleAmount),
//         formattedEligibleAmount: `₹${Math.round(
//           eligibleAmount
//         ).toLocaleString("en-IN")}`,
//         interestRate: `${interestRate}%`,
//         emi: `₹${Math.round(emiForEligible).toLocaleString("en-IN")}`,
//         maxTenure: `${finalTenureYears} years`,
//         tenureMonths,
//         foirUsed: foirPercent,
//         foirAvailable: (foirPercent - foirActual).toFixed(2)
//       });
//     });
//   });

//   eligibleBanks.sort((a, b) => b.eligibleAmount - a.eligibleAmount);

//   const status = eligibleBanks.length > 0 ? "Eligible" : "Not Eligible";
//   const message =
//     eligibleBanks.length > 0
//       ? "Eligible banks found"
//       : "No eligible banks based on current profile";

//   console.log(`\n🎯 Final Result: ${status}`);
//   console.log(`📈 Total Eligible Banks: ${eligibleBanks.length}`);

//   let summary = {};
//   if (eligibleBanks.length > 0) {
//     const topBank = eligibleBanks[0];
//     console.log(`🏆 Best Option: ${topBank.bankName} - ${topBank.formattedEligibleAmount}`);

//     const principal = topBank.eligibleAmount;
//     const rate = parseFloat(topBank.interestRate);
//     const monthlyRate = rate / 12 / 100;
//     const tenureMonths = topBank.tenureMonths;

//     const emi = calculateEMI(principal, monthlyRate, tenureMonths);
//     const totalPayable = emi * tenureMonths;
//     const totalInterest = totalPayable - principal;

//     summary = {
//       principalAmount: `₹${Math.round(principal).toLocaleString("en-IN")}`,
//       totalPayable: `₹${Math.round(totalPayable).toLocaleString("en-IN")}`,
//       totalInterest: `₹${Math.round(totalInterest).toLocaleString("en-IN")}`,
//       tenure: topBank.maxTenure,
//       interestRate: `${rate}%`,
//     };
//   } else {
//     console.log(`❌ No eligible banks found`);
//     summary = {
//       principalAmount: "₹0",
//       totalPayable: "₹0",
//       totalInterest: "₹0",
//       tenure: "0 years",
//       interestRate: "0%",
//     };
//   }

//   return {
//     status,
//     message,
//     eligibleBanks,
//     totalNetIncome,
//     totalEMIs,
//     foirActual: `${foirActual.toFixed(2)}%`,
//     maxTenure: `${remainingYears} years`,
//     summary,
//   };
// };

// // 💡 EMI and Loan Helpers
// function calculateLoanFromEMI(emi, monthlyRate, tenureMonths) {
//   if (monthlyRate === 0) return emi * tenureMonths;
//   return (
//     emi *
//     ((Math.pow(1 + monthlyRate, tenureMonths) - 1) /
//       (monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)))
//   );
// }

// function calculateEMI(principal, monthlyRate, tenureMonths) {
//   if (monthlyRate === 0) return principal / tenureMonths;
//   return (
//     (principal *
//       monthlyRate *
//       Math.pow(1 + monthlyRate, tenureMonths)) /
//     (Math.pow(1 + monthlyRate, tenureMonths) - 1)
//   );
// }

// export default calculateLoanEligibilitySimplified;


const calculateLoanEligibilitySimplified = ({
  cibilScore ,
  loanType,
  applicant,
  coApplicants = [],
  bankData = [],
  criteriaData = {},
  bankProcessingFees = {}, // ✅ Add this parameter
}) => {
  console.log("📥 Simplified Loan Eligibility Input Received");

  const normalize = (str) => str?.toLowerCase().replace(/\s+/g, "") || "";

  const employmentMap = {
    salaried: "salaried",
    selfemployedbusiness: "self-employedbusiness",
    "self-employedbusiness": "self-employedbusiness",
    selfemployedprofessional: "self-employedprofessional",
    "self-employedprofessional": "self-employedprofessional",
  };

  const applicantDob = new Date(applicant.dateOfBirth);
  const empTypeRaw = normalize(applicant.employmentType);
  const empType = employmentMap[empTypeRaw] || empTypeRaw;
  const targetLoan = normalize(loanType);
  const today = new Date();

  let age = today.getFullYear() - applicantDob.getFullYear();
  const m = today.getMonth() - applicantDob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < applicantDob.getDate())) age--;

  if (age < 18) return { status: "Not Eligible", reason: "Applicant must be at least 18 years old" };

  const maxAge = empType === "salaried" ? 60 : 65;
  const remainingYears = maxAge - age;
  if (remainingYears <= 0) return { status: "Not Eligible", reason: "Age exceeds maximum limit" };

  const totalNetIncome =
    (parseFloat(applicant.monthlyNetSalary) || 0) +
    (parseFloat(applicant.otherIncome) || 0) +
    coApplicants.reduce(
      (sum, co) =>
        sum +
        (parseFloat(co.monthlyNetSalary) || 0) +
        (parseFloat(co.otherIncome) || 0),
      0
    );

  const totalEMIs =
    (parseFloat(applicant.existingEMIs) || 0) +
    coApplicants.reduce((sum, co) => sum + (parseFloat(co.existingEMIs) || 0), 0);

  const foirActual = totalNetIncome > 0 ? (totalEMIs / totalNetIncome) * 100 : 0;

  console.log("💰 Financial Summary:");
  console.log(`Total Net Income: ₹${totalNetIncome.toLocaleString("en-IN")}`);
  console.log(`Total Existing EMIs: ₹${totalEMIs.toLocaleString("en-IN")}`);
  console.log(`Current FOIR: ${foirActual.toFixed(2)}%`);

  const eligibleBanks = [];

  bankData.forEach((bank) => {
    console.log(`\n🏦 Processing Bank: ${bank.name}`);
    
    const matchedProducts = bank.activeProducts.filter(
      (p) => normalize(p.productName) === targetLoan
    );

    if (matchedProducts.length === 0) {
      console.log(`❌ No matching products found for loan type: ${loanType}`);
      return;
    }

    matchedProducts.forEach((product) => {
      console.log(`📋 Product: ${product.productName}`);
      
      const criteriaList = criteriaData[bank._id]?.[product.productId] || [];
      if (!criteriaList.length) {
        console.log(`❌ No criteria found for this product`);
        return;
      }

      const cibilRule = criteriaList.find(
        (c) =>
          c.type === "Cibil Score" &&
          cibilScore >= c.rangeStart &&
          cibilScore <= c.rangeEnd
      );
      if (!cibilRule) {
        console.log(`❌ CIBIL Score ${cibilScore} doesn't match any criteria range`);
        return;
      }

      const interestRate =
        empType === "salaried"
          ? parseFloat(cibilRule.salariedValue)
          : parseFloat(cibilRule.nonSalariedValue);
      if (!interestRate) {
        console.log(`❌ No interest rate found for employment type: ${empType}`);
        return;
      }

      console.log(`✅ Interest Rate: ${interestRate}% (${empType})`);

      const monthlyRate = interestRate / 12 / 100;

      const foirRule = criteriaList.find(
        (c) =>
          c.type === "FOIR" &&
          totalNetIncome >= c.rangeStart &&
          totalNetIncome <= c.rangeEnd
      );
      if (!foirRule) {
        console.log(`❌ Income ₹${totalNetIncome.toLocaleString("en-IN")} doesn't match any FOIR criteria range`);
        return;
      }

      const foirPercent =
        empType === "salaried"
          ? foirRule.salariedValue
          : foirRule.nonSalariedValue;

      // 🔥 FOIR Console Logging for each bank
      console.log(`📊 FOIR Details for ${bank.name}:`);
      console.log(`   - FOIR Range: ₹${foirRule.rangeStart.toLocaleString("en-IN")} - ₹${foirRule.rangeEnd.toLocaleString("en-IN")}`);
      console.log(`   - Bank's FOIR Limit: ${foirPercent}% (${empType})`);
      console.log(`   - Applicant's Current FOIR: ${foirActual.toFixed(2)}%`);
      console.log(`   - Available FOIR Buffer: ${(foirPercent - foirActual).toFixed(2)}%`);

      const maxEMI = totalNetIncome * (foirPercent / 100) - totalEMIs;
      
      console.log(`   - Max EMI Capacity: ₹${Math.round(maxEMI).toLocaleString("en-IN")}`);
      
      if (maxEMI <= 0) {
        console.log(`❌ No EMI capacity available (Max EMI: ₹${Math.round(maxEMI)})`);
        return;
      }

      // ✅ Get bank's max allowed tenure for the product
      const bankMaxTenureYears = product.maxTenureYears || 30;

      // ✅ Final tenure = min of age limit and bank limit
      const finalTenureYears = Math.min(remainingYears, bankMaxTenureYears);
      const tenureMonths = finalTenureYears * 12;

      console.log(`   - Max Tenure: ${finalTenureYears} years (${tenureMonths} months)`);

      const eligibleAmount = calculateLoanFromEMI(
        maxEMI,
        monthlyRate,
        tenureMonths
      );
      const emiForEligible = calculateEMI(
        eligibleAmount,
        monthlyRate,
        tenureMonths
      );

      console.log(`✅ ELIGIBLE: ₹${Math.round(eligibleAmount).toLocaleString("en-IN")} @ ${interestRate}%`);
      console.log(`   - EMI: ₹${Math.round(emiForEligible).toLocaleString("en-IN")}`);
      console.log(`   - Tenure: ${finalTenureYears} years`);

      // ✅ Get processing fees for this bank
      const bankFees = bankProcessingFees[bank.name] || {
        processingFee: "Not Available",
        discount: "Not Available",
        houslyCashback: "Not Available",
        validTill: null
      };

      console.log(`💳 Processing Fees for ${bank.name}:`, bankFees);

      eligibleBanks.push({
        bankName: bank.name,
        product: product.productName,
        eligibleAmount: Math.round(eligibleAmount),
        formattedEligibleAmount: `₹${Math.round(
          eligibleAmount
        ).toLocaleString("en-IN")}`,
        interestRate: `${interestRate}%`,
        emi: `₹${Math.round(emiForEligible).toLocaleString("en-IN")}`,
        maxTenure: `${finalTenureYears} years`,
        tenureMonths,
        foirUsed: foirPercent,
        foirAvailable: (foirPercent - foirActual).toFixed(2),
        // ✅ Add processing fees to each bank object
        processingFee: bankFees.processingFee,
        discount: bankFees.discount,
        houslyCashback: bankFees.houslyCashback,
        validTill: bankFees.validTill
      });
    });
  });

  eligibleBanks.sort((a, b) => b.eligibleAmount - a.eligibleAmount);

  const status = eligibleBanks.length > 0 ? "Eligible" : "Not Eligible";
  const message =
    eligibleBanks.length > 0
      ? "Eligible banks found"
      : "No eligible banks based on current profile";

  console.log(`\n🎯 Final Result: ${status}`);
  console.log(`📈 Total Eligible Banks: ${eligibleBanks.length}`);

  let summary = {};
  if (eligibleBanks.length > 0) {
    const topBank = eligibleBanks[0];
    console.log(`🏆 Best Option: ${topBank.bankName} - ${topBank.formattedEligibleAmount}`);

    const principal = topBank.eligibleAmount;
    const rate = parseFloat(topBank.interestRate);
    const monthlyRate = rate / 12 / 100;
    const tenureMonths = topBank.tenureMonths;

    const emi = calculateEMI(principal, monthlyRate, tenureMonths);
    const totalPayable = emi * tenureMonths;
    const totalInterest = totalPayable - principal;

    summary = {
      principalAmount: `₹${Math.round(principal).toLocaleString("en-IN")}`,
      totalPayable: `₹${Math.round(totalPayable).toLocaleString("en-IN")}`,
      totalInterest: `₹${Math.round(totalInterest).toLocaleString("en-IN")}`,
      tenure: topBank.maxTenure,
      interestRate: `${rate}%`,
      // ✅ Add processing fee info to summary
      processingFee: topBank.processingFee,
      discount: topBank.discount,
      houslyCashback: topBank.houslyCashback
    };
  } else {
    console.log(`❌ No eligible banks found`);
    summary = {
      principalAmount: "₹0",
      totalPayable: "₹0",
      totalInterest: "₹0",
      tenure: "0 years",
      interestRate: "0%",
      processingFee: "Not Available",
      discount: "Not Available",
      houslyCashback: "Not Available"
    };
  }

  return {
    status,
    message,
    eligibleBanks,
    totalNetIncome,
    totalEMIs,
    foirActual: `${foirActual.toFixed(2)}%`,
    maxTenure: `${remainingYears} years`,
    summary,
  };
};

// 💡 EMI and Loan Helpers
function calculateLoanFromEMI(emi, monthlyRate, tenureMonths) {
  if (monthlyRate === 0) return emi * tenureMonths;
  return (
    emi *
    ((Math.pow(1 + monthlyRate, tenureMonths) - 1) /
      (monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)))
  );
}

function calculateEMI(principal, monthlyRate, tenureMonths) {
  if (monthlyRate === 0) return principal / tenureMonths;
  return (
    (principal *
      monthlyRate *
      Math.pow(1 + monthlyRate, tenureMonths)) /
    (Math.pow(1 + monthlyRate, tenureMonths) - 1)
  );
}

export default calculateLoanEligibilitySimplified;