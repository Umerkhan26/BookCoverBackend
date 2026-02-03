"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const addOn_controller_1 = require("../controllers/addOn.controller");
const router = express_1.default.Router();
router.post("/createAddOn", addOn_controller_1.createAddOn);
router.get("/getByPage/:page", addOn_controller_1.getAddOnsByPage);
router.get("/getaddOnsByPackageId:packageId", addOn_controller_1.getAddOns);
exports.default = router;
