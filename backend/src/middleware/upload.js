const multer = require("multer");
const path = require("path");
const { v4: uuid } = require("uuid");

const imageTypes = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/svg+xml",
];

const documentTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const videoTypes = [
  "video/mp4",
  "video/webm",
  "video/ogg",
  "video/quicktime",
];
const uploadDir = process.env.UPLOAD_DIR || "./uploads";
const maxFileSizeMb = Number.parseInt(process.env.MAX_FILE_UPLOAD_MB || "15", 10);
const maxVideoFileSizeMb = Number.parseInt(process.env.MAX_VIDEO_UPLOAD_MB || "100", 10);

function createFilename(_req, file, callback) {
  const extension = path.extname(file.originalname);
  callback(null, `${uuid()}${extension}`);
}

function createUpload(destination, fileFilter, fileSizeMb = maxFileSizeMb) {
  return multer({
    storage: multer.diskStorage({ destination, filename: createFilename }),
    fileFilter,
    limits: { fileSize: fileSizeMb * 1024 * 1024 },
  });
}

const uploadImage = createUpload(
  (_req, _file, callback) => {
    callback(null, uploadDir);
  },
  (_req, file, callback) => {
    const allowed = [...imageTypes, ...documentTypes];

    if (allowed.includes(file.mimetype)) {
      callback(null, true);
      return;
    }

    callback(new Error(`File type ${file.mimetype} is not allowed`));
  }
);

const uploadResume = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => {
      callback(null, path.join(uploadDir, "resumes"));
    },
    filename: createFilename,
  }),
  fileFilter: (_req, file, callback) => {
    if (documentTypes.includes(file.mimetype)) {
      callback(null, true);
      return;
    }

    callback(new Error("Only PDF and Word documents are allowed for resumes"));
  },
  limits: { fileSize: maxFileSizeMb * 1024 * 1024 },
});

const uploadVideo = createUpload(
  (_req, _file, callback) => {
    callback(null, uploadDir);
  },
  (_req, file, callback) => {
    if (videoTypes.includes(file.mimetype)) {
      callback(null, true);
      return;
    }

    callback(new Error(`File type ${file.mimetype} is not allowed`));
  },
  maxVideoFileSizeMb
);

module.exports = { uploadImage, uploadResume, uploadVideo, maxFileSizeMb, maxVideoFileSizeMb };
