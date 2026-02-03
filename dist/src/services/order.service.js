"use strict";
// import { Package } from "../models/package.model";
// import { AddOn } from "../models/addOn.model";
// import { Order, IOrder } from "../models/order.model";
// import { IAddOn } from "../models/addOn.model";
// import { createErrorResponse } from "../utils/errorResponse"; // Custom error handling function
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
exports.getAllOrdersService = exports.getOrdersByUserIdService = exports.createOrder = void 0;
// /**
//  * Creates an order and calculates the total price.
//  * @param userId - The ID of the user placing the order.
//  * @param packageId - The ID of the selected package.
//  * @param addOnIds - The list of additional add-ons selected by the user.
//  * @param orderDetails - Additional order details like book info, cover style, etc.
//  * @returns The created order.
//  */
// export const createOrder = async (
//   userId: string,
//   packageId: string,
//   addOnIds: string[],
//   orderDetails: any // Include all the extra form fields here
// ): Promise<IOrder> => {
//   try {
//     // Fetch selected package
//     const selectedPackage = await Package.findById(packageId);
//     if (!selectedPackage) {
//       throw createErrorResponse("Package not found", 404); // Custom error handling
//     }
//     // Initialize total price with the base package price
//     let totalPrice = selectedPackage.price;
//     let selectedAddOns: IAddOn[] = [];
//     // Calculate price with add-ons
//     if (addOnIds && addOnIds.length > 0) {
//       selectedAddOns = await AddOn.find({ _id: { $in: addOnIds } });
//       selectedAddOns.forEach((addOn) => (totalPrice += addOn.price));
//     }
//     // Create a new order with all the details
//     const newOrder: IOrder = new Order({
//       user: userId,
//       package: packageId,
//       addOns: selectedAddOns.map((a) => a._id),
//       totalPrice,
//       status: "Submitted",  // Status passed from frontend or default to "Pending"
//       ...orderDetails,
//     });
//     // Save the new order to the database
//     await newOrder.save();
//     return newOrder;
//   } catch (error:any) {
//     // Handle errors gracefully
//     throw createErrorResponse(error.message || "Error creating order", error.statusCode || 500);
//   }
// };
// new updated 
const package_model_1 = require("../models/package.model");
const addOn_model_1 = require("../models/addOn.model");
const order_model_1 = require("../models/order.model");
const user_model_1 = require("../models/user.model"); // Import User model
const errorResponse_1 = require("../utils/errorResponse"); // Custom error handling function
/**
 * Creates an order and calculates the total price.
 * @param userId - The ID of the user placing the order.
 * @param packageId - The ID of the selected package.
 * @param addOnIds - The list of additional add-ons selected by the user.
 * @param orderDetails - Additional order details like book info, cover style, etc.
 * @returns The created order.
 */
const createOrder = (userId, packageId, addOnIds, orderDetails // Include all the extra form fields here
) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Verify if the userId exists in the User collection
        const user = yield user_model_1.User.findOne({ userId }); // Match against userId in the User collection
        if (!user) {
            throw (0, errorResponse_1.createErrorResponse)("User not found", 404); // Custom error handling for user not found
        }
        // Fetch selected package
        const selectedPackage = yield package_model_1.Package.findById(packageId);
        if (!selectedPackage) {
            throw (0, errorResponse_1.createErrorResponse)("Package not found", 404); // Custom error handling for package not found
        }
        // Initialize total price with the base package price
        let totalPrice = selectedPackage.price;
        let selectedAddOns = [];
        // Calculate price with add-ons
        if (addOnIds && addOnIds.length > 0) {
            selectedAddOns = yield addOn_model_1.AddOn.find({ _id: { $in: addOnIds } });
            selectedAddOns.forEach((addOn) => (totalPrice += addOn.price));
        }
        // Create a new order with all the details
        const newOrder = new order_model_1.Order(Object.assign({ user: userId, package: packageId, addOns: selectedAddOns.map((a) => a._id), totalPrice, status: "Submitted" }, orderDetails));
        // Save the new order to the database
        yield newOrder.save();
        return newOrder;
    }
    catch (error) {
        // Handle errors gracefully
        throw (0, errorResponse_1.createErrorResponse)(error.message || "Error creating order", error.statusCode || 500);
    }
});
exports.createOrder = createOrder;
/**
 * Fetches all orders for the given userId.
 * @param userId - The ID of the user whose orders we want to fetch.
 * @returns The list of orders for the specified user.
 */
const getOrdersByUserIdService = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Fetch orders associated with the userId
        const orders = yield order_model_1.Order.find({ user: userId }).populate("package").populate("addOns").populate("user");
        // If no orders are found, throw an error
        if (!orders || orders.length === 0) {
            throw (0, errorResponse_1.createErrorResponse)("No orders found for this user", 404);
        }
        return orders;
    }
    catch (error) {
        throw (0, errorResponse_1.createErrorResponse)("Error fetching orders", 500);
    }
});
exports.getOrdersByUserIdService = getOrdersByUserIdService;
//   /**
//  * Fetches all orders from the database.
//  * @returns The list of all orders.
//  */
//   export const getAllOrdersService = async (): Promise<IOrder[]> => {
//     try {
//       // Fetch all orders and populate the related details (package, addOns, user)
//       const orders = await Order.find()
//         .populate("package") // Populate package details
//         .populate("user")    // Populate user details
//         .populate("addOns"); // Populate addOns details
//       // Log the orders to check the populated data
//       console.log("Orders with populated user:", orders);
//       if (!orders || orders.length === 0) {
//         throw createErrorResponse("No orders found", 404);
//       }
//       return orders;
//     } catch (error) {
//       throw createErrorResponse("Error fetching all orders", 500);
//     }
//   };
const getAllOrdersService = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Fetch all orders, without populating the user field
        const orders = yield order_model_1.Order.find().populate("package").populate("addOns");
        // Manually populate the user data based on userId (which is a string)
        const ordersWithUsers = yield Promise.all(orders.map((order) => __awaiter(void 0, void 0, void 0, function* () {
            // Manually find the user using the userId (which is a string)
            const user = yield user_model_1.User.findOne({ userId: order.user }); // Use userId as string for query
            // If user is found, add the user details to the order object
            if (user) {
                order.user = user; // Assign the full user document to the user field
            }
            return order;
        })));
        // If no orders are found, throw an error
        if (!ordersWithUsers || ordersWithUsers.length === 0) {
            throw (0, errorResponse_1.createErrorResponse)("No orders found", 404);
        }
        return ordersWithUsers; // Returns the orders with full user data populated
    }
    catch (error) {
        throw (0, errorResponse_1.createErrorResponse)("Error fetching all orders", 500);
    }
});
exports.getAllOrdersService = getAllOrdersService;
