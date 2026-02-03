"use strict";
// import { Request, Response } from "express";
// import { Order, IOrder } from "../models/order.model";
// import { Package } from "../models/package.model";
// import { AddOn, IAddOn } from "../models/addOn.model";
// import { createOrder, getAllOrdersService } from "../services/order.service"; // Import the service function
// import { ErrorResponse,createErrorResponse } from "../utils/errorResponse"; // Optional: Custom error handling
// import { getOrdersByUserIdService } from "../services/order.service"; // Import the service function
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleGetAllOrders = exports.handleGetOrdersByUserId = exports.handleCreateOrder = void 0;
const order_service_1 = require("../services/order.service"); // Import the service function
const errorResponse_1 = require("../utils/errorResponse"); // Optional: Custom error handling
const order_service_2 = require("../services/order.service"); // Import the service function
/**
 * Handles the creation of a new order.
 * @param req - The request object.
 * @param res - The response object.
 */
const handleCreateOrder = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { userId, // Extract userId from the request body
        packageId, addOnIds, bookTitle, bookSubtitle, authorName, genre, seriesContinuation, summary, coverStyle, coverMood, colorPalette, examples, file, firstOrder, shareOnPortfolio, paymentMethod, status, userContacts, // New field for user contacts
         } = req.body;
        // Log the received userId for debugging
        console.log("Received userId:", userId);
        // Call the service to create an order
        const newOrder = yield (0, order_service_1.createOrder)(userId, // Make sure the correct userId is passed
        packageId, addOnIds, {
            bookTitle,
            bookSubtitle,
            authorName,
            genre,
            seriesContinuation,
            summary,
            coverStyle,
            coverMood,
            colorPalette,
            examples,
            file,
            firstOrder,
            shareOnPortfolio,
            paymentMethod,
            status: "Submitted", // Order status is Pending by default
            paymentStatus: "Unpaid", // Assuming default payment status is Unpaid
            userContacts, // Passing the new field
        });
        // Respond with the created order
        res.status(201).json({
            message: "Order placed successfully",
            order: newOrder,
        });
    }
    catch (error) {
        // Handle error using the error response factory
        const customError = error;
        if (customError && customError.statusCode) {
            res.status(customError.statusCode).json({ message: customError.message, stack: customError.stack });
        }
        else {
            // Handle unknown errors
            const unknownError = (0, errorResponse_1.createErrorResponse)("Error creating order", 500);
            res.status(unknownError.statusCode).json({ message: unknownError.message, stack: unknownError.stack });
        }
    }
});
exports.handleCreateOrder = handleCreateOrder;
/**
 * Handles fetching orders by userId.
 * @param req - The request object.
 * @param res - The response object.
 */
const handleGetOrdersByUserId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { userId } = req.params; // Get userId from URL params
        // Call the service to fetch orders for the given userId
        const orders = yield (0, order_service_2.getOrdersByUserIdService)(userId);
        // Respond with the fetched orders
        res.status(200).json({
            message: "Orders fetched successfully",
            orders,
        });
    }
    catch (error) {
        // Handle error
        const customError = error;
        if (customError && customError.statusCode) {
            res.status(customError.statusCode).json({ message: customError.message, stack: customError.stack });
        }
        else {
            const unknownError = (0, errorResponse_1.createErrorResponse)("Error fetching orders", 500);
            res.status(unknownError.statusCode).json({ message: unknownError.message, stack: unknownError.stack });
        }
    }
});
exports.handleGetOrdersByUserId = handleGetOrdersByUserId;
/**
 * Handles fetching all orders.
 * @param req - The request object.
 * @param res - The response object.
 */
const handleGetAllOrders = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Call the service to fetch all orders
        const orders = yield (0, order_service_1.getAllOrdersService)();
        // Respond with the fetched orders
        res.status(200).json({
            message: "All orders fetched successfully",
            orders,
        });
    }
    catch (error) {
        // Handle error
        const customError = error;
        if (customError && customError.statusCode) {
            res.status(customError.statusCode).json({ message: customError.message, stack: customError.stack });
        }
        else {
            const unknownError = (0, errorResponse_1.createErrorResponse)("Error fetching orders", 500);
            res.status(unknownError.statusCode).json({ message: unknownError.message, stack: unknownError.stack });
        }
    }
});
exports.handleGetAllOrders = handleGetAllOrders;
