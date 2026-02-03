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
exports.createPackageService = exports.getPackagesByPageService = void 0;
const package_model_1 = require("../models/package.model");
const getPackagesByPageService = (page) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        return yield package_model_1.Package.find({ page });
    }
    catch (error) {
        throw new Error(`Error fetching packages: ${error.message}`);
    }
});
exports.getPackagesByPageService = getPackagesByPageService;
const createPackageService = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const newPackage = new package_model_1.Package({
            name: data.name,
            price: data.price,
            features: data.features,
            freeFeatures: data.freeFeatures || [],
            page: data.page,
            conceptPricing: data.conceptPricing || []
        });
        return yield newPackage.save();
    }
    catch (error) {
        console.error("error in creating package", error);
        throw new Error(`Error creating package: ${error.message}`);
    }
});
exports.createPackageService = createPackageService;
