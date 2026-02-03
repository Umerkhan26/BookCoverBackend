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
exports.deleteBookRequestById = exports.getBookRequestById = exports.getAllBookRequests = exports.createBookRequest = void 0;
const coverIdea_model_1 = __importDefault(require("../models/coverIdea.model"));
/**
 * Creates a new book request
 */
const createBookRequest = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const bookRequest = new coverIdea_model_1.default(data);
        return yield bookRequest.save();
    }
    catch (error) {
        throw new Error("Failed to create book request.");
    }
});
exports.createBookRequest = createBookRequest;
/**
 * Fetches all book requests
 */
const getAllBookRequests = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        return yield coverIdea_model_1.default.find();
    }
    catch (error) {
        throw new Error("Failed to fetch book requests.");
    }
});
exports.getAllBookRequests = getAllBookRequests;
/**
 * Fetches a single book request by ID
 */
const getBookRequestById = (id) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        return yield coverIdea_model_1.default.findById(id);
    }
    catch (error) {
        console.error("Database error while fetching book request:", error);
        throw new Error("Failed to fetch book request.");
    }
});
exports.getBookRequestById = getBookRequestById;
/**
 * Deletes a book request by ID
 */
const deleteBookRequestById = (id) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const result = yield coverIdea_model_1.default.findByIdAndDelete(id);
        if (!result)
            throw new Error("Book request not found.");
    }
    catch (error) {
        throw new Error("Failed to delete book request.");
    }
});
exports.deleteBookRequestById = deleteBookRequestById;
