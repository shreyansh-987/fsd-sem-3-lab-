const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directory exists
const uploadDir = path.resolve(__dirname, '../../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Storage configuration with path sanitization
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    // Prevent path traversal and strip illegal filesystem characters
    const sanitizedBaseName = path.basename(file.originalname)
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .replace(/\.{2,}/g, '.');
    cb(null, `${uniqueSuffix}-${sanitizedBaseName}`);
  }
});

// Strict file filter for supported data file formats
const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.csv', '.xlsx', '.xls'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  // Explicitly reject executable / script extensions
  const dangerousExtensions = ['.exe', '.bat', '.cmd', '.ps1', '.js', '.sh', '.py', '.php', '.vbs', '.msi'];
  if (dangerousExtensions.includes(ext)) {
    const error = new Error(`Executable files (${ext}) are strictly prohibited.`);
    error.statusCode = 400;
    error.code = 'DANGEROUS_FILE_TYPE';
    return cb(error, false);
  }

  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    const error = new Error(`Unsupported file type "${ext}". Please upload a CSV (.csv) or Excel (.xlsx / .xls) file.`);
    error.statusCode = 400;
    error.code = 'INVALID_FILE_TYPE';
    cb(error, false);
  }
};

// 25 MB max limit as requested in Module 3
const MAX_FILE_SIZE_MB = 25;

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_MB * 1024 * 1024 // 25 MB
  }
});

module.exports = upload;
