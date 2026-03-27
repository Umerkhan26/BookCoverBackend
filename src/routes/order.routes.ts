import express from "express";
import {
  handleCreateOrder,
  handleDeleteOrder,
  handleGetAllOrders,
  handleGetOrdersByUserId,
} from "../controllers/order.controller";

const router = express.Router();

router.post("/create", handleCreateOrder);
router.get("/getAllorders", handleGetAllOrders);

router.get("/getOrderByUserId/:userId", handleGetOrdersByUserId); // Fetch orders by userId

router.delete("/deleteOrder/:id", handleDeleteOrder);

export default router;
