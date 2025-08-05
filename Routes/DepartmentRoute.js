import express from "express";
import {
  createDepartment,
  getAllDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
} from "../Controller/DepartmentController.js";

const router = express.Router();

router.post("/add-department", createDepartment);
router.get("/get-department", getAllDepartments);
router.get("/get-onedep/:id", getDepartmentById);
router.put("/update-department/:id", updateDepartment);
router.delete("/delete-department/:id", deleteDepartment);

export default router;
