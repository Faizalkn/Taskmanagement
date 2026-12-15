const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const multer = require("multer");

const profileUploadDirectory = path.join(
  __dirname,
  "..",
  "uploads",
  "profiles",
);

const extensionsByMimeType = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const uploader = multer({
  storage: multer.diskStorage({
    destination(req, file, callback) {
      fs.mkdir(profileUploadDirectory, { recursive: true }, (error) => {
        callback(error, profileUploadDirectory);
      });
    },
    filename(req, file, callback) {
      const extension = extensionsByMimeType[file.mimetype];
      callback(null, `${req.user.userId}-${crypto.randomUUID()}${extension}`);
    },
  }),
  limits: {
    files: 1,
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter(req, file, callback) {
    if (!extensionsByMimeType[file.mimetype]) {
      const error = new Error("Choose a JPG, PNG, or WebP profile image.");
      error.statusCode = 400;
      callback(error);
      return;
    }

    callback(null, true);
  },
});

const uploadProfileImage = (req, res, next) => {
  uploader.single("profileImage")(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      error.statusCode = 400;
      if (error.code === "LIMIT_FILE_SIZE") {
        error.message = "Profile images must be 5 MB or smaller.";
      }
    }

    if (error) {
      next(error);
      return;
    }

    next();
  });
};

module.exports = { profileUploadDirectory, uploadProfileImage };
