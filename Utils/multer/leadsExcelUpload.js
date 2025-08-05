import multer from "multer";
import path from "path";

// Storage configuration for leads import
const leadsStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/leadsExcel"),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.parse(file.originalname).name
      .replace(/\s+/g, "-")
      .replace(/[^a-zA-Z0-9-_]/g, "");
    cb(null, `${Date.now()}-${base}${ext}`);
  }
});

// File filter for CSV and XLSX files
const leadsExcelFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ext === ".csv" || ext === ".xlsx") {
    cb(null, true);
  } else {
    cb(new Error("Only CSV and XLSX files are allowed"), false);
  }
};

// Multer middleware for leads file upload (max 10MB)
const leadsExcelUpload = multer({
  storage: leadsStorage,
  fileFilter: leadsExcelFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

export default leadsExcelUpload;
