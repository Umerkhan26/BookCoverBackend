"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class ErrorHandler extends Error {
    constructor(statusCode, message, errors) {
        super(message);
        this.statusCode = statusCode;
        this.message = message;
        this.errors = errors;
        // Capture the stack trace for debugging
        if (process.env.NODE_ENV !== 'production') {
            this.stackTrace = this.stack;
        }
        // Ensure prototype chain is properly maintained
        Object.setPrototypeOf(this, new.target.prototype);
    }
}
exports.default = ErrorHandler;
