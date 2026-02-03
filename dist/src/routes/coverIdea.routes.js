"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const coverIdea_controller_1 = require("../controllers/coverIdea.controller");
const upload_middleware_1 = __importDefault(require("../middlewares/upload.middleware"));
const router = express_1.default.Router();
// Create a new book request (with image upload)
router.post("/createCoverIdea", upload_middleware_1.default, coverIdea_controller_1.createBookRequestController);
// Get all book requests
router.get("/getCoverIdeas", coverIdea_controller_1.getAllBookRequestsController);
// Get a specific book request by ID
router.get("/getCoverIdeasById/:id", coverIdea_controller_1.getBookRequestByIdController);
// Delete a book request by ID
router.delete("/deleteCoverIdeasById/:id", coverIdea_controller_1.deleteBookRequestController);
exports.default = router;
