// import { Request, Response } from "express";
// import { Order, IOrder } from "../models/order.model";
// import { Package } from "../models/package.model";
// import { AddOn, IAddOn } from "../models/addOn.model";
// import { createOrder, getAllOrdersService } from "../services/order.service"; // Import the service function
// import { ErrorResponse,createErrorResponse } from "../utils/errorResponse"; // Optional: Custom error handling
// import { getOrdersByUserIdService } from "../services/order.service"; // Import the service function

// /**
//  * Handles the creation of a new order.
//  * @param req - The request object.
//  * @param res - The response object.
//  */
// export const handleCreateOrder = async (req: Request, res: Response): Promise<void> => {
//   try {
//     const {
//       userId,
//       packageId,
//       addOnIds,
//       bookTitle,
//       bookSubtitle,
//       authorName,
//       genre,
//       seriesContinuation,
//       summary,
//       coverStyle,
//       coverMood,
//       colorPalette,
//       examples,
//       file,
//       firstOrder,
//       shareOnPortfolio,
//       paymentMethod,
//       status,
//     } = req.body;

//     // Call the service to create an order
//     const newOrder = await createOrder(
//       userId,
//       packageId,
//       addOnIds,
//       {
//         bookTitle,
//         bookSubtitle,
//         authorName,
//         genre,
//         seriesContinuation,
//         summary,
//         coverStyle,
//         coverMood,
//         colorPalette,
//         examples,
//         file,
//         firstOrder,
//         shareOnPortfolio,
//         paymentMethod,
//         status: "Submitted", // Order status is Pending by default
//         paymentStatus: "Unpaid", // Assuming default payment status is Unpaid
//       }
//     );

//     // Respond with the created order
//     res.status(201).json({
//       message: "Order placed successfully",
//       order: newOrder,
//     });
//   } catch (error) {
//     // Handle error using the error response factory
//     const customError = error as ErrorResponse;

//     if (customError && customError.statusCode) {
//       res.status(customError.statusCode).json({ message: customError.message, stack: customError.stack });
//     } else {
//       // Handle unknown errors
//       const unknownError = createErrorResponse("Error creating order", 500);
//       res.status(unknownError.statusCode).json({ message: unknownError.message, stack: unknownError.stack });
//     }
//   }
// };

// UPDATED ONE

import { Request, Response } from "express";
import { Order, IOrder } from "../models/order.model";
import { Package } from "../models/package.model";
import { AddOn, IAddOn } from "../models/addOn.model";
import {
  createOrder,
  getAllOrdersService,
  handleDeleteOrderByIdService,
} from "../services/order.service"; // Import the service function
import { ErrorResponse, createErrorResponse } from "../utils/errorResponse"; // Optional: Custom error handling
import { getOrdersByUserIdService } from "../services/order.service"; // Import the service function
import { getStringParam } from "../utils/params.util";
import {
  parsePaginationQuery,
  buildPaginationMeta,
  DEFAULT_API_PAGE_LIMIT,
  MAX_API_PAGE_LIMIT,
} from "../utils/pagination.util";

/** Normalize yes/no / boolean from portal `<select>` values. */
const triStateToBool = (v: unknown): boolean | undefined => {
  if (v === undefined || v === null || v === "") return undefined;
  if (typeof v === "boolean") return v;
  if (typeof v === "string") {
    const s = v.toLowerCase();
    if (s === "yes" || s === "true") return true;
    if (s === "no" || s === "false") return false;
  }
  return undefined;
};

/**
 * Portfolio: yes | no | unknown ("Yes, but only after the book").
 * Stores consent text for admin and a boolean for simple filtering.
 */
const normalizeShareOnPortfolio = (
  v: unknown,
): { shareOnPortfolio?: boolean; shareOnPortfolioConsent?: string } => {
  if (v === undefined || v === null || v === "") return {};
  if (typeof v === "boolean") {
    return {
      shareOnPortfolio: v,
      shareOnPortfolioConsent: v ? "yes" : "no",
    };
  }
  if (typeof v === "string") {
    const s = v.toLowerCase();
    if (s === "yes")
      return { shareOnPortfolio: true, shareOnPortfolioConsent: "yes" };
    if (s === "no")
      return { shareOnPortfolio: false, shareOnPortfolioConsent: "no" };
    if (s === "unknown") {
      return {
        shareOnPortfolio: true,
        shareOnPortfolioConsent: "after_publication",
      };
    }
  }
  return {};
};

/**
 * Handles the creation of a new order.
 * @param req - The request object.
 * @param res - The response object.
 */
export const handleCreateOrder = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const {
      userId, // Extract userId from the request body
      packageId,
      addOnIds,
      bookTitle,
      bookSubtitle,
      name,
      authorName,
      narratorName,
      genre,
      seriesContinuation,
      summary,
      coverStyle,
      prefferedCoverStyle,
      likeToSeeOnCover,
      coverMood,
      colorPalette,
      examples,
      file,
      firstOrder,
      shareOnPortfolio,
      paymentMethod,
      userContacts, // New field for user contacts
    } = req.body;

    const coverStyleResolved =
      coverStyle || prefferedCoverStyle || undefined;
    const shareNorm = normalizeShareOnPortfolio(shareOnPortfolio);
    const firstOrderResolved = triStateToBool(firstOrder) ?? false;

    // Log the received userId for debugging
    console.log("Received userId:", userId);

    // Call the service to create an order
    const newOrder = await createOrder(
      userId, // Make sure the correct userId is passed
      packageId,
      addOnIds,
      {
        bookTitle,
        bookSubtitle,
        name,
        authorName,
        narratorName,
        genre,
        seriesContinuation,
        summary,
        coverStyle: coverStyleResolved,
        prefferedCoverStyle,
        likeToSeeOnCover,
        coverMood,
        colorPalette,
        examples,
        file,
        firstOrder: firstOrderResolved,
        ...shareNorm,
        paymentMethod,
        status: "Submitted", // Order status is Pending by default
        paymentStatus: "Unpaid", // Assuming default payment status is Unpaid
        userContacts, // Passing the new field
      },
    );

    // Respond with the created order
    res.status(201).json({
      message: "Order placed successfully",
      order: newOrder,
    });
  } catch (error) {
    // Handle error using the error response factory
    const customError = error as ErrorResponse;

    if (customError && customError.statusCode) {
      res
        .status(customError.statusCode)
        .json({ message: customError.message, stack: customError.stack });
    } else {
      // Handle unknown errors
      const unknownError = createErrorResponse("Error creating order", 500);
      res
        .status(unknownError.statusCode)
        .json({ message: unknownError.message, stack: unknownError.stack });
    }
  }
};

/**
 * Handles fetching orders by userId.
 * @param req - The request object.
 * @param res - The response object.
 */
export const handleGetOrdersByUserId = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const userId = getStringParam(req.params.userId); // Get userId from URL params

    // Call the service to fetch orders for the given userId
    const orders = await getOrdersByUserIdService(userId);

    // Respond with the fetched orders
    res.status(200).json({
      message: "Orders fetched successfully",
      orders,
    });
  } catch (error) {
    // Handle error
    const customError = error as ErrorResponse;
    if (customError && customError.statusCode) {
      res
        .status(customError.statusCode)
        .json({ message: customError.message, stack: customError.stack });
    } else {
      const unknownError = createErrorResponse("Error fetching orders", 500);
      res
        .status(unknownError.statusCode)
        .json({ message: unknownError.message, stack: unknownError.stack });
    }
  }
};

/**
 * Handles fetching all orders.
 * @param req - The request object.
 * @param res - The response object.
 */
export const handleGetAllOrders = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { page, limit, skip } = parsePaginationQuery(req, {
      defaultLimit: DEFAULT_API_PAGE_LIMIT,
      maxLimit: MAX_API_PAGE_LIMIT,
    });
    const { orders, total } = await getAllOrdersService(skip, limit);
    const meta = buildPaginationMeta(total, page, limit);
    res.status(200).json({
      message: "All orders fetched successfully",
      orders,
      ...meta,
    });
  } catch (error) {
    // Handle error
    const customError = error as ErrorResponse;
    if (customError && customError.statusCode) {
      res
        .status(customError.statusCode)
        .json({ message: customError.message, stack: customError.stack });
    } else {
      const unknownError = createErrorResponse("Error fetching orders", 500);
      res
        .status(unknownError.statusCode)
        .json({ message: unknownError.message, stack: unknownError.stack });
    }
  }
};

export const handleDeleteOrder = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = getStringParam(req.params.id);
    await handleDeleteOrderByIdService(id);
    res.status(200).json({ message: "Order deleted successfully." });
  } catch (error) {
    const customError = error as ErrorResponse;
    if (customError && customError.statusCode) {
      res
        .status(customError.statusCode)
        .json({ message: customError.message, stack: customError.stack });
    } else {
      const unknownError = createErrorResponse("Error deleting order", 500);
      res
        .status(unknownError.statusCode)
        .json({ message: unknownError.message, stack: unknownError.stack });
    }
  }
};
