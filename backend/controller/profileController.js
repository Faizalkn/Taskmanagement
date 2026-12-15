const fs = require("fs/promises");
const path = require("path");
const User = require("../models/userModel");
const { profileUploadDirectory } = require("../middleware/profileImageUpload");

const removeFile = async (filePath) => {
  if (!filePath) return;

  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
};

const isValidImage = (buffer, mimeType) => {
  if (mimeType === "image/jpeg") {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (mimeType === "image/png") {
    return buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    );
  }

  return (
    mimeType === "image/webp" &&
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  );
};

const serializeProfile = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  profileImage: user.profileImage || "",
});

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");

    if (!user) {
      const error = new Error("User profile not found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({ success: true, user: serializeProfile(user) });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email =
      typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";

    if (!name || name.length > 100) {
      const error = new Error("Name is required and must be 100 characters or fewer.");
      error.statusCode = 400;
      throw error;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      const error = new Error("Enter a valid email address.");
      error.statusCode = 400;
      throw error;
    }

    if (req.file) {
      const imageBuffer = await fs.readFile(req.file.path);
      if (!isValidImage(imageBuffer, req.file.mimetype)) {
        const error = new Error("The uploaded file is not a valid image.");
        error.statusCode = 400;
        throw error;
      }
    }

    const user = await User.findById(req.user.userId);
    if (!user) {
      const error = new Error("User profile not found");
      error.statusCode = 404;
      throw error;
    }

    const emailOwner = await User.findOne({
      email,
      _id: { $ne: user._id },
    }).select("_id");

    if (emailOwner) {
      const error = new Error("That email address is already in use.");
      error.statusCode = 400;
      throw error;
    }

    const previousImage = user.profileImage;
    user.name = name;
    user.email = email;
    if (req.file) {
      user.profileImage = `/uploads/profiles/${req.file.filename}`;
    }

    await user.save();

    if (
      req.file &&
      previousImage &&
      previousImage.startsWith("/uploads/profiles/")
    ) {
      try {
        await removeFile(
          path.join(profileUploadDirectory, path.basename(previousImage)),
        );
      } catch (error) {
        console.error("Could not remove the previous profile image:", error);
      }
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: serializeProfile(user),
    });
  } catch (error) {
    if (req.file) {
      try {
        await removeFile(req.file.path);
      } catch (cleanupError) {
        console.error("Could not remove the rejected profile image:", cleanupError);
      }
    }

    next(error);
  }
};

module.exports = { getProfile, updateProfile };
