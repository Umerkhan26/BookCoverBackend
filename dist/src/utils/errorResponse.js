"use strict";
// errorResponse.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.createErrorResponse = void 0;
/**
 * Factory function to create an error response object.
 * @param message - The error message.
 * @param statusCode - The HTTP status code associated with the error.
 * @returns An error response object.
 */
const createErrorResponse = (message, statusCode) => {
    const errorResponse = { message, statusCode };
    // Capture stack trace if needed
    if (Error.captureStackTrace) {
        Error.captureStackTrace(errorResponse, exports.createErrorResponse);
        errorResponse.stack = errorResponse.stack || "";
    }
    return errorResponse;
};
exports.createErrorResponse = createErrorResponse;
