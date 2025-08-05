import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/enqueryExcel"),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.parse(file.originalname).name.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9-_]/g, "");
    cb(null, `${Date.now()}-${base}${ext}`);
  }
});

const excelFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  cb(ext === ".csv" || ext === ".xlsx" ? null : new Error("Only CSV and XLSX allowed"), ext === ".csv" || ext === ".xlsx");
};

const enqueryExcelUpload = multer({ storage, fileFilter: excelFilter, limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB max

export default enqueryExcelUpload;
