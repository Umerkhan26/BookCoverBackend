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
exports.getAddOnsByPackageId = exports.getAddOnsByPackageService = exports.getAddOnsByPageService = exports.createAddOnService = void 0;
const addOn_model_1 = require("../models/addOn.model");
const createAddOnService = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const newAddOn = new addOn_model_1.AddOn({
            name: data.name,
            qty: data.qty,
            price: data.price,
            page: data.page,
            package: data.packageId, // Ensure this matches the schema
        });
        // Save the new AddOn
        const savedAddOn = yield newAddOn.save();
        // Populate 'package' field before returning
        const fullAddOn = yield addOn_model_1.AddOn.findById(savedAddOn._id);
        return fullAddOn;
    }
    catch (error) {
        throw new Error(`Error creating add-on: ${error.message}`);
    }
});
exports.createAddOnService = createAddOnService;
const getAddOnsByPageService = (page) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        return yield addOn_model_1.AddOn.find({ page }).populate("package"); // ✅ Populating package details
    }
    catch (error) {
        throw new Error(`Error fetching add-ons: ${error.message}`);
    }
});
exports.getAddOnsByPageService = getAddOnsByPageService;
const getAddOnsByPackageService = (packageId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        return yield addOn_model_1.AddOn.find({ package: packageId }).populate("package"); // ✅ Fetching by package
    }
    catch (error) {
        throw new Error(`Error fetching add-ons by package: ${error.message}`);
    }
});
exports.getAddOnsByPackageService = getAddOnsByPackageService;
const getAddOnsByPackageId = (packageId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const addOns = yield addOn_model_1.AddOn.find({ package: packageId }); // Fetch all add-ons related to packageId
        return addOns;
    }
    catch (error) {
        throw new Error(`Error fetching add-ons: ${error.message}`);
    }
});
exports.getAddOnsByPackageId = getAddOnsByPackageId;
