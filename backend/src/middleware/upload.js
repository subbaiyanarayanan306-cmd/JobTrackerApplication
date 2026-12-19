const multer = require('multer');
const { httpError } = require('../utils/helpers');

const ALLOWED_MIME_TYPES = [
  'text/csv',
  'application/csv',
  'text/plain',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/octet-stream',
];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    const hasAllowedName = /\.(csv|xlsx)$/i.test(file.originalname);
    const hasAllowedType = ALLOWED_MIME_TYPES.includes(file.mimetype);
    if (!hasAllowedName || !hasAllowedType) {
      return cb(httpError(400, 'Wrong file type. Please upload a .csv or .xlsx file.'));
    }
    cb(null, true);
  },
});

const uploadCsv = upload.single('file');

module.exports = { uploadCsv };
