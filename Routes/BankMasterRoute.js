// import express from "express";
// import {
//   createBank,
//   getAllBanks,
//   getBankById,
//   updateBank,
//   deleteBank,
// } from "../Controller/BankMasterController.js";

// const router = express.Router();

// // Routes
// router.post("/add-bank", createBank);
// router.get("/get-bank", getAllBanks);
// router.get("/:id", getBankById);
// router.put("/update-bank/:id", updateBank);
// router.delete("/delete-bank/:id", deleteBank);

// export default router;



// --------------------------------------------------------------------------------------------------




import express from "express";
import {
  createBank,
  getAllBanks,
  updateBank,
  deleteBank,
  getBank,
  getBankBankers,
  getBankWithProducts
} from "../Controller/BankMasterController.js";

const router = express.Router();

// Bank routes
router.post("/add-bank", createBank);
router.get("/get-banks", getAllBanks);
router.put("/update-bank/:id", updateBank);
router.delete("/delete-bank/:id", deleteBank);
router.get("/get-bank/:id", getBank);

// Bankers for a specific bank

export default router;
