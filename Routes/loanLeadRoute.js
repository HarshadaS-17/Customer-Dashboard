// routes/loanRequirementRoutes.js
import express from 'express';
import {
  createLoanRequirement,
  getAllLoanRequirements,
  getLoanRequirementById,
  updateLoanRequirement,
  deleteLoanRequirement,
  importLeads
} from '../Controller/loanLeadController.js';
import leadsExcelUpload from '../Utils/multer/leadsExcelUpload.js';

const router = express.Router();

router.post('/add-loan-lead', createLoanRequirement);
router.get('/get-loan-lead', getAllLoanRequirements);
router.get('/get-loan-lead/:id', getLoanRequirementById);
router.put('/update-loan-lead/:id', updateLoanRequirement);
router.delete('/delete-loan-lead/:id', deleteLoanRequirement);
router.post("/import-loan-lead",leadsExcelUpload.single("file"),importLeads)


export default router;
