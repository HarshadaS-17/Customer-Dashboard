import Department from "../Model/DepartmentModel.js";
import { ApiResponse } from "../Utils/ApiResponse.js";

// Create Department
const createDepartment = async (req, res) => {
  try {
    const { name } = req.body;
    const newDepartment = new Department({ name });
    await newDepartment.save();

    res
      .status(201)
      .json(
        new ApiResponse(
          201,
          { newDepartment },
          "Department created successfully"
        )
      );
  } catch (err) {
    res
      .status(500)
      .json(
        new ApiResponse(500, null, `Error creating department: ${err.message}`)
      );
  }
};

// Get All Departments
const getAllDepartments = async (req, res) => {
  try {
    const departments = await Department.find();
    res
      .status(200)
      .json(
        new ApiResponse(200, departments, "Departments fetched successfully")
      );
  } catch (err) {
    res
      .status(500)
      .json(
        new ApiResponse(500, null, `Error fetching departments: ${err.message}`)
      );
  }
};

// Get Department by ID
const getDepartmentById = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res
        .status(404)
        .json(new ApiResponse(404, null, "Department not found"));
    }
    res
      .status(200)
      .json(
        new ApiResponse(200, department, "Department fetched successfully")
      );
  } catch (err) {
    res
      .status(500)
      .json(
        new ApiResponse(500, null, `Error fetching department: ${err.message}`)
      );
  }
};

// Update Department
const updateDepartment = async (req, res) => {
  try {
    const { name } = req.body;
    const updatedDepartment = await Department.findByIdAndUpdate(
      req.params.id,
      { name },
      { new: true }
    );

    if (!updatedDepartment) {
      return res
        .status(404)
        .json(new ApiResponse(404, null, "Department not found for update"));
    }

    res
      .status(200)
      .json(
        new ApiResponse(
          200,
          updatedDepartment,
          "Department updated successfully"
        )
      );
  } catch (err) {
    res
      .status(500)
      .json(
        new ApiResponse(500, null, `Error updating department: ${err.message}`)
      );
  }
};

// Delete Department
const deleteDepartment = async (req, res) => {
  try {
    const deletedDepartment = await Department.findByIdAndDelete(req.params.id);
    if (!deletedDepartment) {
      return res
        .status(404)
        .json(new ApiResponse(404, null, "Department not found for deletion"));
    }

    res
      .status(200)
      .json(new ApiResponse(200, null, "Department deleted successfully"));
  } catch (err) {
    res
      .status(500)
      .json(
        new ApiResponse(500, null, `Error deleting department: ${err.message}`)
      );
  }
};

export {
  createDepartment,
  getAllDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
};
