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
exports.resetPasswordService = exports.verifyOtpService = exports.forgotPasswordService = exports.deleteUserService = exports.updateUserStatusService = exports.getAllUsers = exports.loginUser = exports.verifyUserEmail = exports.registerUser = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const user_model_1 = __importDefault(require("../models/user.model"));
const errorHandler_1 = __importDefault(require("../utils//errorHandler"));
const email_util_1 = require("../utils/email.util");
const mongoose_1 = __importDefault(require("mongoose"));
const email_util_2 = require("../utils/email.util");
const registerUser = (userData) => __awaiter(void 0, void 0, void 0, function* () {
    const { firstName, lastName, email, password, role } = userData;
    const existingUser = yield user_model_1.default.findOne({ email });
    if (existingUser) {
        throw new errorHandler_1.default(400, 'Email already in use');
    }
    const verificationToken = jsonwebtoken_1.default.sign({ email }, process.env.JWT_SECRET, { expiresIn: '30m' });
    const user = new user_model_1.default({
        userId: new mongoose_1.default.Types.ObjectId().toHexString(),
        firstName,
        lastName,
        email,
        password,
        role,
        verificationToken,
        verificationTokenExpiry: new Date(Date.now() + 30 * 60 * 1000), // Set expiry to 30 min
    });
    yield user.save();
    yield (0, email_util_1.sendVerificationEmail)(user.email, verificationToken);
    return user;
});
exports.registerUser = registerUser;
const verifyUserEmail = (token) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        console.log('Received token:', decoded);
        const user = yield user_model_1.default.findOne({
            email: decoded.email,
            verificationToken: token,
        });
        if (!user) {
            throw new errorHandler_1.default(404, 'User not found or invalid token');
        }
        if (user.verificationTokenExpiry < new Date()) {
            throw new errorHandler_1.default(400, 'Verification token has expired');
        }
        user.isVerified = true;
        user.verificationToken = '';
        user.verificationTokenExpiry = undefined;
        yield user.save();
        return user;
    }
    catch (error) {
        console.error('Error:', error);
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            throw new errorHandler_1.default(400, 'Invalid token format');
        }
        if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
            throw new errorHandler_1.default(400, 'Token has expired');
        }
        if (error instanceof errorHandler_1.default) {
            throw error;
        }
        throw new errorHandler_1.default(500, 'Failed to verify email');
    }
});
exports.verifyUserEmail = verifyUserEmail;
const loginUser = (email, password) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield user_model_1.default.findOne({ email });
    if (!user) {
        throw new errorHandler_1.default(400, 'Invalid email or password');
    }
    if (!user.isVerified) {
        throw new errorHandler_1.default(400, 'Account not verified. Please check your email.');
    }
    const isMatch = yield bcrypt_1.default.compare(password, user.password);
    if (!isMatch) {
        throw new errorHandler_1.default(400, 'Invalid email or password');
    }
    const token = jsonwebtoken_1.default.sign({ userId: user._id, email: user.email, role: user.role }, process.env.JWT_SECRET, {
        expiresIn: '1h',
    });
    return {
        user: {
            userId: user.userId,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
            isVerified: user.isVerified,
        },
        token,
    };
});
exports.loginUser = loginUser;
const getAllUsers = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const users = yield user_model_1.default.find({}, "-password");
        return users;
    }
    catch (error) {
        throw new Error("Error fetching users");
    }
});
exports.getAllUsers = getAllUsers;
const updateUserStatusService = (userId, blocked) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const updatedUser = yield user_model_1.default.findOneAndUpdate({ userId }, { blocked }, { new: true });
        return updatedUser;
    }
    catch (error) {
        throw new Error('Error updating user status');
    }
});
exports.updateUserStatusService = updateUserStatusService;
const deleteUserService = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const deletedUser = yield user_model_1.default.findOneAndDelete({ userId });
        return deletedUser;
    }
    catch (error) {
        throw new Error('Error deleting user');
    }
});
exports.deleteUserService = deleteUserService;
const forgotPasswordService = (email) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield user_model_1.default.findOne({ email });
    if (!user) {
        throw new errorHandler_1.default(404, 'User not found');
    }
    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordOTP = otp;
    user.resetPasswordExpiry = new Date(Date.now() + 10 * 60 * 1000); // valid for 10 min
    user.otpVerified = false;
    yield user.save();
    yield (0, email_util_2.sendPasswordResetEmail)(user.email, otp);
    return { message: 'OTP sent successfully to your email' };
});
exports.forgotPasswordService = forgotPasswordService;
// === 2. Verify OTP ===
const verifyOtpService = (email, otp) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield user_model_1.default.findOne({ email });
    if (!user) {
        throw new errorHandler_1.default(404, 'User not found');
    }
    if (!user.resetPasswordOTP || !user.resetPasswordExpiry) {
        throw new errorHandler_1.default(400, 'No OTP request found');
    }
    if (user.resetPasswordExpiry < new Date()) {
        throw new errorHandler_1.default(400, 'OTP has expired');
    }
    if (user.resetPasswordOTP !== otp) {
        throw new errorHandler_1.default(400, 'Invalid OTP');
    }
    user.otpVerified = true;
    yield user.save();
    return { message: 'OTP verified successfully' };
});
exports.verifyOtpService = verifyOtpService;
// === 3. Reset Password ===
const resetPasswordService = (email, newPassword) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield user_model_1.default.findOne({ email });
    if (!user) {
        throw new errorHandler_1.default(404, 'User not found');
    }
    if (!user.otpVerified) {
        throw new errorHandler_1.default(400, 'OTP not verified');
    }
    const hashedPassword = yield bcrypt_1.default.hash(newPassword, 10);
    user.password = hashedPassword;
    // clear OTP data
    user.resetPasswordOTP = undefined;
    user.resetPasswordExpiry = undefined;
    user.otpVerified = false;
    yield user.save();
    return { message: 'Password reset successful' };
});
exports.resetPasswordService = resetPasswordService;
