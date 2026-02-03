"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const order_controller_1 = require("../controllers/order.controller");
const router = express_1.default.Router();
router.post("/create", order_controller_1.handleCreateOrder);
router.get("/getAllorders", order_controller_1.handleGetAllOrders);
router.get("/getOrderByUserId/:userId", order_controller_1.handleGetOrdersByUserId); // Fetch orders by userId
exports.default = router;
