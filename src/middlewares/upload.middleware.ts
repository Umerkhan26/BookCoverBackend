import { Request, Response, NextFunction } from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import dotenv from "dotenv";

dotenv.config();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configure Multer Storage (default)
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req: Request, file: Express.Multer.File) => ({
    folder: "book_requests", // Folder in Cloudinary
    format: "jpeg", // Image format
    public_id: file.originalname.split(".")[0], // Keep original name
  }),
});

// Initialize Multer with Cloudinary storage
const upload = multer({ storage });

// Middleware function to handle file uploads
export const uploadMiddleware = upload.array("comparableCovers", 4); // Allows up to 4 images

// Blog image upload (single)
const blogStorage = new CloudinaryStorage({
  cloudinary,
  params: async (req: Request, file: Express.Multer.File) => ({
    folder: "blog_images",
    // keep original extension when possible
    public_id: `${Date.now()}-${file.originalname.split(".")[0]}`,
  }),
});

const blogUpload = multer({ storage: blogStorage });
export const uploadBlogImageMiddleware = blogUpload.single("image");

export default uploadMiddleware;
