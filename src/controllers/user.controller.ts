import { Request, Response } from 'express';
import { registerUser, verifyUserEmail, loginUser, getAllUsers, updateUserStatusService, deleteUserService, forgotPasswordService, verifyOtpService, resetPasswordService } from '../services/user.service';
import User, { IUser } from '../models/user.model';
import { AuthRequest } from '../types/AuthRequest.types';
import { getStringParam } from '../utils/params.util';
import {
  parsePaginationQuery,
  buildPaginationMeta,
  DEFAULT_API_PAGE_LIMIT,
  MAX_API_PAGE_LIMIT,
} from '../utils/pagination.util';

export const register = async (req: Request, res: Response): Promise<any> => {
  try {
    const userData = req.body;

    const user = await registerUser(userData);

    return res.status(201).json({
      success: true,
      message: 'Registration successful. OTP has been sent to your email for verification.',
      data: {
        userId: user.userId,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
      },
    });
  } catch (error: any) {
    console.error('Register Error:', error);

    // Custom handled errors (your ErrorHandler)
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    // Mongoose validation errors
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid input data',
        errors: Object.values(error.errors).map((err: any) => err.message),
      });
    }

    // Duplicate email (MongoDB unique index)
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists',
      });
    }

    // Fallback
    return res.status(500).json({
      success: false,
      message: 'Something went wrong during registration',
    });
  }
};


import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const verifyEmail = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        message: 'Email and OTP are required',
      });
    }

    const user = await verifyUserEmail(email, otp);

    return res.status(200).json({
      message: 'Email verified successfully',
      user,
    });
  } catch (error: any) {
    console.error('Verification Error:', error.message);

    return res.status(error.statusCode || 500).json({
      message: error.message || 'Email verification failed',
    });
  }
};




export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const loginData = await loginUser(email, password);

    res.status(200).json({ message: 'Login successful', ...loginData });
  } catch (error: any) {
    res.status(error.statusCode || 400).json({ message: error.message || 'Login failed' });
  }
};


export const getUsers = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip } = parsePaginationQuery(req, {
      defaultLimit: DEFAULT_API_PAGE_LIMIT,
      maxLimit: MAX_API_PAGE_LIMIT,
    });
    const { users, total } = await getAllUsers(skip, limit);
    const meta = buildPaginationMeta(total, page, limit);
    res.status(200).json({
      message: 'Users fetched successfully',
      users,
      ...meta,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch users' });
  }
};



export const updateUserStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      res.status(403).json({ message: 'Access denied. Only admins are allowed' });
      return;
    }

    const userId = getStringParam(req.params.userId);
    const { status } = req.body;
    console.log("Request received:", req.params, req.body);

    const user = await User.findOne({ userId });

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    user.status = status;
    await user.save();

    res.status(200).json({ message: 'User status updated successfully', user });
  } catch (error: any) {
    res.status(500).json({ message: 'Internal server error', error: error.message });
  }
};

export const deleteUser = async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const userId = getStringParam(req.params.userId);

    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Only admins can delete users.' });
    }

    const deletedUser = await deleteUserService(userId);

    if (!deletedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({ message: 'User deleted successfully' });
  } catch (error: any) {
    return res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
};


export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const response = await forgotPasswordService(email);
    res.status(200).json(response);
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;
    const response = await verifyOtpService(email, otp);
    res.status(200).json(response);
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { email, newPassword } = req.body;
    const response = await resetPasswordService(email, newPassword);
    res.status(200).json(response);
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};