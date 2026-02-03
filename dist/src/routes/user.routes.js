"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const user_controller_1 = require("../controllers/user.controller");
const auth_middleware_1 = __importDefault(require("../middlewares/auth.middleware"));
const router = express_1.default.Router();
router.post('/register', user_controller_1.register);
router.post('/login', user_controller_1.login);
router.get('/verify-email', user_controller_1.verifyEmail);
router.get("/getAllUsers", user_controller_1.getUsers);
router.put('/update-status/:userId', auth_middleware_1.default, user_controller_1.updateUserStatus);
router.delete('/delete-user/:userId', auth_middleware_1.default, user_controller_1.deleteUser);
router.post('/forgot-password', user_controller_1.forgotPassword);
router.post('/verify-otp', user_controller_1.verifyOtp);
router.post('/reset-password', user_controller_1.resetPassword);
exports.default = router;
