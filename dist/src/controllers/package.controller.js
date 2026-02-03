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
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPackage = exports.getPackagesByPage = void 0;
const package_service_1 = require("../services/package.service");
const getPackagesByPage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { page } = req.params; // Change from req.query to req.params
        if (!page || typeof page !== "string") {
            res.status(400).json({ message: "Invalid or missing 'page' parameter" });
            return;
        }
        const packages = yield (0, package_service_1.getPackagesByPageService)(page);
        res.status(200).json(packages);
    }
    catch (error) {
        res.status(500).json({ message: "Error fetching packages", error: error.message });
    }
});
exports.getPackagesByPage = getPackagesByPage;
const createPackage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Log the incoming request body for debugging
        console.log("Received request body:", req.body);
        const packages = req.body; // Now we expect an array of packages
        // Loop through each package in the array
        for (const packageData of packages) {
            const { name, price, features, freeFeatures, page, conceptPricing } = packageData;
            // Check for missing required fields for each package
            if (!name || !price || !page) {
                console.error("Missing required fields for package:", { name, price, page });
                res.status(400).json({ message: "Name, price, and page are required for each package" });
                return;
            }
            // Validate that features and freeFeatures are arrays
            if (!Array.isArray(features) || !Array.isArray(freeFeatures)) {
                console.error("Invalid data types for features or freeFeatures:", { features, freeFeatures });
                res.status(400).json({ message: "'features' and 'freeFeatures' must be arrays" });
                return;
            }
            // Validate that conceptPricing (if provided) is an array
            if (conceptPricing && !Array.isArray(conceptPricing)) {
                console.error("Invalid data type for conceptPricing:", conceptPricing);
                res.status(400).json({ message: "'conceptPricing' must be an array" });
                return;
            }
            // Call the service to create the package
            yield (0, package_service_1.createPackageService)({
                name,
                price,
                features,
                freeFeatures,
                page,
                conceptPricing
            });
        }
        // Return success response once all packages are processed
        res.status(201).json({
            message: "Packages created successfully"
        });
    }
    catch (error) {
        // Log the error for debugging
        console.error("Error creating packages:", error);
        // Return a generic error response
        res.status(500).json({
            message: "Error creating packages",
            error: error.message
        });
    }
});
exports.createPackage = createPackage;
