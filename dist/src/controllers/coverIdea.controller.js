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
exports.deleteBookRequestController = exports.getBookRequestByIdController = exports.getAllBookRequestsController = exports.createBookRequestController = void 0;
const coverIdea_service_1 = require("../services/coverIdea.service");
const coverIdea_model_1 = __importDefault(require("../models/coverIdea.model"));
const mongoose_1 = __importDefault(require("mongoose"));
/**
 * Create a new book request
 */
const createBookRequestController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, title, genre, isSeries, description, coverPreference, mainCharacters, keyObjects, setting, email } = req.body;
        // Get uploaded image URLs from Cloudinary
        const comparableCovers = req.files ? req.files.map((file) => file.path) : [];
        // Create a new book request object with the correct type
        const newBookRequest = new coverIdea_model_1.default({
            name,
            title,
            genre,
            isSeries,
            description,
            coverPreference,
            mainCharacters,
            keyObjects,
            setting,
            comparableCovers,
            email,
        });
        // Save to database
        const savedBookRequest = yield newBookRequest.save();
        res.status(201).json({ message: "Book request created successfully!", bookRequest: savedBookRequest });
    }
    catch (error) {
        res.status(500).json({ message: error.message || "Failed to create book request." });
    }
});
exports.createBookRequestController = createBookRequestController;
/**
 * Get all book requests
 */
const getAllBookRequestsController = (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const bookRequests = yield (0, coverIdea_service_1.getAllBookRequests)();
        res.status(200).json(bookRequests);
    }
    catch (error) {
        res.status(500).json({ message: error.message || "Failed to fetch book requests." });
    }
});
exports.getAllBookRequestsController = getAllBookRequestsController;
/**
 * Get a single book request by ID
 */
const getBookRequestByIdController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        // Validate if the ID is a proper MongoDB ObjectId
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ error: "Invalid book request ID format." });
        }
        // Fetch book request
        const bookRequest = yield (0, coverIdea_service_1.getBookRequestById)(id);
        if (!bookRequest) {
            return res.status(404).json({ error: "Book request not found." });
        }
        res.status(200).json(bookRequest);
    }
    catch (error) {
        console.error("Error fetching book request:", error);
        res.status(500).json({ error: "Internal server error. Please try again later." });
    }
});
exports.getBookRequestByIdController = getBookRequestByIdController;
/**
 * Delete a book request by ID
 */
const deleteBookRequestController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        yield (0, coverIdea_service_1.deleteBookRequestById)(id);
        res.status(200).json({ message: "Book request deleted successfully." });
    }
    catch (error) {
        res.status(500).json({ message: error.message || "Failed to delete book request." });
    }
});
exports.deleteBookRequestController = deleteBookRequestController;
