import express from "express";
import {
  register,
  verifyEmail,
  login,
  getUsers,
  updateUserStatus,
  deleteUser,
  forgotPassword,
  verifyOtp,
  resetPassword,
} from "../controllers/user.controller";
import verifyAdmin from "../middlewares/auth.middleware";
const router = express.Router();

router.post("/register", register);

router.post("/login", login);

router.post("/verify-email", verifyEmail);

router.get("/getAllUsers", getUsers);

router.put("/update-status/:userId", verifyAdmin, updateUserStatus);

router.delete("/delete-user/:userId", verifyAdmin, deleteUser);

router.post("/forgot-password", forgotPassword);

router.post("/verify-otp", verifyOtp);

router.post("/reset-password", resetPassword);
export default router;
