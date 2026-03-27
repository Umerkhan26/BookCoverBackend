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
exports.getAddOns = exports.getAddOnsByPackage = exports.getAddOnsByPage = exports.createAddOn = void 0;
const addOn_service_1 = require("../services/addOn.service");
const createAddOn = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { packageId, addons } = req.body;
        if (!packageId || !Array.isArray(addons) || addons.length === 0) {
            res.status(400).json({ message: "packageId and at least one add-on are required" });
            return;
        }
        const savedAddOns = [];
        for (const addOn of addons) {
            const { name, qty, price, page } = addOn;
            if (!name || !price || qty === undefined || !page) {
                res.status(400).json({ message: "Name, price, qty, and page are required for each add-on" });
                return;
            }
            const savedAddOn = yield (0, addOn_service_1.createAddOnService)({ name, qty, price, page, packageId });
            savedAddOns.push(savedAddOn); // Store saved add-ons
        }
        res.status(201).json({
            message: "Add-ons created successfully",
            data: savedAddOns, // Return saved data
        });
    }
    catch (error) {
        res.status(500).json({ message: "Error creating add-ons", error: error.message });
    }
});
exports.createAddOn = createAddOn;
const getAddOnsByPage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { page } = req.params;
        if (!page) {
            res.status(400).json({ message: "Page parameter is required" });
            return;
        }
        const pageParam = Array.isArray(page) ? page[0] : page;
        const addOns = yield (0, addOn_service_1.getAddOnsByPageService)(pageParam);
        res.status(200).json({ message: "Add-ons fetched successfully", addOns });
    }
    catch (error) {
        res.status(500).json({ message: "Error fetching add-ons", error: error.message });
    }
});
exports.getAddOnsByPage = getAddOnsByPage;
const getAddOnsByPackage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { packageId } = req.params; // 🔹 Fetching by packageId
        if (!packageId) {
            res.status(400).json({ message: "Package ID parameter is required" });
            return;
        }
        const packageIdParam = Array.isArray(packageId) ? packageId[0] : packageId;
        const addOns = yield (0, addOn_service_1.getAddOnsByPackageService)(packageIdParam);
        res.status(200).json({ message: "Add-ons fetched successfully", addOns });
    }
    catch (error) {
        res.status(500).json({ message: "Error fetching add-ons by package", error: error.message });
    }
});
exports.getAddOnsByPackage = getAddOnsByPackage;
const getAddOns = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { packageId } = req.params; // Extract packageId from params
        if (!packageId) {
            res.status(400).json({ message: "Package ID is required" });
            return;
        }
        const packageIdParam = Array.isArray(packageId) ? packageId[0] : packageId;
        const addOns = yield (0, addOn_service_1.getAddOnsByPackageId)(packageIdParam);
        if (addOns.length === 0) {
            res.status(404).json({ message: "No add-ons found for this package" });
            return;
        }
        res.status(200).json({ message: "Add-ons fetched successfully", data: addOns });
    }
    catch (error) {
        res.status(500).json({ message: "Error fetching add-ons", error: error.message });
    }
});
exports.getAddOns = getAddOns;
