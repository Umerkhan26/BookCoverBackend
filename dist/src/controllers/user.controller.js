"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPassword = exports.verifyOtp = exports.forgotPassword = exports.deleteUser = exports.updateUserStatus = exports.getUsers = exports.login = exports.verifyEmail = exports.register = void 0;
const user_service_1 = require("../services/user.service");
const user_model_1 = __importDefault(require("../models/user.model"));
const register = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userData = req.body;
        const user = yield (0, user_service_1.registerUser)(userData);
        res.status(201).json({
            message: 'Registration successful! Please check your email to verify your account.',
            user,
        });
    }
    catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message || 'Error registering user' });
    }
});
exports.register = register;
// export const verifyEmail = async (req: Request, res: Response):Promise<any> => {
//   try {
//     const { token } = req.query;
//     if (!token) {
//       return res.status(400).json({ message: 'Token is required' });
//     }
//     const user = await verifyUserEmail(token as string); 
//     console.log("Token:", user);
//     res.status(200).json({ message: 'Email verified successfully!', user });
//   } catch (error: any) {
//     res.status(error.statusCode || 400).json({ message: error.message || 'Failed to verify email' });
//   }
// };
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables
dotenv_1.default.config();
const verifyEmail = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { token } = req.query;
        console.log("request received from frontend", req.query);
        // If no token is provided
        if (!token) {
            return res.redirect(`${process.env.FRONT_END_URL}/register?status=failed&message=Token is required`);
        }
        const user = yield (0, user_service_1.verifyUserEmail)(token);
        console.log("User Verified:", user);
        // Redirect to homepage
        return res.redirect(`${process.env.FRONT_END_URL}/?status=success&message=Email verified successfully`);
    }
    catch (error) {
        console.error("Verification Error:", error.message);
        // Redirect to registration page with failure message
        return res.redirect(`${process.env.FRONT_END_URL}/register?status=failed&message=${encodeURIComponent(error.message)}`);
    }
});
exports.verifyEmail = verifyEmail;
const login = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, password } = req.body;
        const loginData = yield (0, user_service_1.loginUser)(email, password);
        res.status(200).json(Object.assign({ message: 'Login successful' }, loginData));
    }
    catch (error) {
        res.status(error.statusCode || 400).json({ message: error.message || 'Login failed' });
    }
});
exports.login = login;
const getUsers = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const users = yield (0, user_service_1.getAllUsers)();
        res.status(200).json({ message: "Users fetched successfully", users });
    }
    catch (error) {
        res.status(500).json({ message: error.message || "Failed to fetch users" });
    }
});
exports.getUsers = getUsers;
const updateUserStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || req.user.role !== 'admin') {
            res.status(403).json({ message: 'Access denied. Only admins are allowed' });
            return;
        }
        const { userId } = req.params;
        const { status } = req.body;
        console.log("Request received:", req.params, req.body);
        const user = yield user_model_1.default.findOne({ userId });
        if (!user) {
            res.status(404).json({ message: 'User not found' });
            return;
        }
        user.status = status;
        yield user.save();
        res.status(200).json({ message: 'User status updated successfully', user });
    }
    catch (error) {
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});
exports.updateUserStatus = updateUserStatus;
const deleteUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { userId } = req.params;
        if (!req.user || req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied. Only admins can delete users.' });
        }
        const deletedUser = yield (0, user_service_1.deleteUserService)(userId);
        if (!deletedUser) {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(200).json({ message: 'User deleted successfully' });
    }
    catch (error) {
        return res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
});
exports.deleteUser = deleteUser;
const forgotPassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email } = req.body;
        const response = yield (0, user_service_1.forgotPasswordService)(email);
        res.status(200).json(response);
    }
    catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
});
exports.forgotPassword = forgotPassword;
const verifyOtp = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, otp } = req.body;
        const response = yield (0, user_service_1.verifyOtpService)(email, otp);
        res.status(200).json(response);
    }
    catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
});
exports.verifyOtp = verifyOtp;
const resetPassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, newPassword } = req.body;
        const response = yield (0, user_service_1.resetPasswordService)(email, newPassword);
        res.status(200).json(response);
    }
    catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
});
exports.resetPassword = resetPassword;
