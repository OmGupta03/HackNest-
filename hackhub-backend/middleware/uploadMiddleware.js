const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'presentationPdf') {
      cb(null, 'uploads/presentations');
    } else if (file.fieldname === 'screenshots') {
      cb(null, 'uploads/screenshots');
    } else {
      cb(null, req.uploadFolder || 'uploads/misc');
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedImages = ['image/jpeg', 'image/png', 'image/webp'];
  const allowedDocs = ['application/pdf'];

  if (file.fieldname === 'presentationPdf') {
    if (allowedDocs.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Presentation must be a PDF file'), false);
  } else {
    if (allowedImages.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only JPEG, PNG, or WEBP images are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB cap
});

const setUploadFolder = (folder) => (req, res, next) => {
  req.uploadFolder = `uploads/${folder}`;
  next();
};

module.exports = { upload, setUploadFolder };
