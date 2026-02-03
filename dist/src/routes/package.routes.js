"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const package_controller_1 = require("../controllers/package.controller");
const router = express_1.default.Router();
router.get("/getPackagesByPage", package_controller_1.getPackagesByPage);
router.get("/getPackagesByPage/:page", package_controller_1.getPackagesByPage); // Use :page as URL parameter
exports.default = router;
