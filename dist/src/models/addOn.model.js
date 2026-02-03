"use strict";
// import mongoose, { Document, Schema } from "mongoose";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddOn = exports.AddOnSchema = void 0;
// export interface IAddOn extends Document {
//   name: string;
//   qty: number; // ✅ Changed from description to qty
//   price: number;
//   page: string;
// }
// const AddOnSchema = new Schema<IAddOn>({
//   name: { type: String, required: true },
//   qty: { type: Number, required: true }, // ✅ Added qty field
//   price: { type: Number, required: true },
//   page: { type: String, required: true }, 
// });
// export const AddOn = mongoose.model<IAddOn>("AddOn", AddOnSchema);
const mongoose_1 = require("mongoose");
exports.AddOnSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    qty: { type: Number, required: true },
    price: { type: Number, required: true },
    page: { type: String, required: true },
    package: { type: mongoose_1.Schema.Types.ObjectId, ref: "Package", required: true } // ✅ Ensure it's 'package'
});
exports.AddOn = (0, mongoose_1.model)("AddOn", exports.AddOnSchema);
