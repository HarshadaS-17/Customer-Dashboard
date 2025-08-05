// // make a multer middle ware for the file upload
// import path from 'path';
// import multer from 'multer';
// const upload = multer({
//     dest: "uploads/",
//     limits: { fileSize: 50 * 1024 * 1024 }, // 50mb in size of the file
//     storage: multer.diskStorage({
//         destination: 'uploads/',
//         filename: function (req, file, cb) {
//             cb(null, file.originalname)
//         }
//     }),
//     fileFilter: (_req, file, cb) => {
//         let ext = path.extname(file.originalname);
//         if (
//             ext !== ".jpg" &&
//             ext !== ".jpeg" &&
//             ext !== ".png" &&
//             ext !== '.mp4'
//         ) {
//             cb("unsuppoerted file", false);
//             return;
//         }
//         cb(null, true);
//     }
// })


// // export default upload;
// import multer from "multer";
// import path from "path";

// const storage = multer.diskStorage({
//   destination: "uploads/",
//   filename: (req, file, cb) => {
//     cb(null, Date.now() + "-" + file.originalname);
//   }
// });

// const upload = multer({
//   storage,
//   limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
//   fileFilter: (req, file, cb) => {
//     const ext = path.extname(file.originalname).toLowerCase();
//     if (ext !== ".csv" && ext !== ".xlsx") {
//       return cb(new Error("Only CSV and XLSX files are allowed"), false);
//     }
//     cb(null, true);
//   }
// });

// export default upload;


// // kamlesh work

// import multer from "multer";
// import path from "path";

// // Disk storage config
// const storage = multer.diskStorage({
//   destination: "uploads/",
//   filename: (req, file, cb) => {
//     cb(null, Date.now() + "-" + file.originalname);
//   },
// });

// // Accept only image files
// const upload = multer({
//   storage,
//   limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max file size
//   fileFilter: (req, file, cb) => {
//     const ext = path.extname(file.originalname).toLowerCase();
//     const allowedExt = [".jpg", ".jpeg", ".png", ".webp"];

//     if (!allowedExt.includes(ext)) {
//       return cb(
//         new Error("Only image files (JPG, JPEG, PNG, WEBP) are allowed"),
//         false
//       );
//     }

//     cb(null, true);
//   },
// });

// export default upload;



// // utils/multerConfig.js
// import multer from "multer";
// import path from "path";

// // Storage config (You can switch to AWS S3 later)
// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, "uploads/"); // store in 'uploads' folder
//   },
//   filename: function (req, file, cb) {
//     const ext = path.extname(file.originalname);
//     cb(null, Date.now() + "-" + file.fieldname + ext);
//   }
// });

// const fileFilter = (req, file, cb) => {
//   const allowedTypes = [
//     "image/jpeg",
//     "image/png",
//     "application/pdf",
//     "application/msword",
//     "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
//   ];
//   if (allowedTypes.includes(file.mimetype)) {
//     cb(null, true);
//   } else {
//     cb(new Error("Unsupported file type"), false);
//   }
// };

// const upload = multer({ storage, fileFilter });

// export default upload;


// utils/multerConfig.js
import multer from "multer";
import path from "path";

// Storage config (with original file name)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/"); // store in 'uploads' folder
  },
  filename: function (req, file, cb) {
    const originalName = path.parse(file.originalname).name; // filename without extension
    const ext = path.extname(file.originalname); // file extension
    const safeName = originalName.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9-_]/g, ""); // sanitize
    cb(null, `${Date.now()}-${safeName}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Unsupported file type"), false);
  }
};

const upload = multer({ storage, fileFilter });

export default upload;
