import mongoose, { Document, Schema } from "mongoose";
import { IUser } from "./user.model";

export interface IOrder extends Document {
  // user: mongoose.Types.ObjectId;

  user: IUser | mongoose.Types.ObjectId; // Allow user to be either a full IUser or ObjectId
  package: mongoose.Types.ObjectId;
  addOns: mongoose.Types.ObjectId[];
  totalPrice: number;
  status: "Pending" | "Completed" | "Cancelled" | "Submitted";
  paymentStatus: "Unpaid" | "Paid";
  bookTitle: string;
  bookSubtitle?: string;
  /** Submitter name from portal order form ("Your name"). */
  name?: string;
  authorName?: string;
  narratorName?: string;
  genre: string;
  seriesContinuation?: string;
  summary?: string;
  coverStyle?: string;
  /** Portal field spelling (preferred cover style). */
  prefferedCoverStyle?: string;
  /** Cover content / references text from the form. */
  likeToSeeOnCover?: string;
  coverMood?: string;
  colorPalette?: string;
  examples?: string;
  file?: string; // file upload
  firstOrder?: boolean;
  shareOnPortfolio?: boolean;
  /** Portal raw choice: yes | no | after_publication (from form value `unknown`). */
  shareOnPortfolioConsent?: string;
  paymentMethod: string;
  userContacts?: string[]; // New field for sharing contacts freely
}

const OrderSchema = new Schema<IOrder>({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  package: { type: Schema.Types.ObjectId, ref: "Package", required: true },
  addOns: [{ type: Schema.Types.ObjectId, ref: "AddOn" }],
  totalPrice: { type: Number, required: true },
  status: { type: String, enum: ["Pending", "Completed", "Cancelled", "Submitted"], default: "Pending" },
  paymentStatus: { type: String, enum: ["Unpaid", "Paid"], default: "Unpaid" },
  bookTitle: { type: String, required: true },
  bookSubtitle: { type: String },
  name: { type: String },
  authorName: { type: String },
  narratorName: { type: String },
  genre: { type: String, required: true },
  seriesContinuation: { type: String },
  summary: { type: String },
  coverStyle: { type: String },
  prefferedCoverStyle: { type: String },
  likeToSeeOnCover: { type: String },
  coverMood: { type: String },
  colorPalette: { type: String },
  examples: { type: String },
  file: { type: String },
  firstOrder: { type: Boolean },
  shareOnPortfolio: { type: Boolean },
  shareOnPortfolioConsent: { type: String },
  paymentMethod: { type: String },
  userContacts: { type: [String], default: [] }, // New field for contacts
}, { timestamps: true });

export const Order = mongoose.model<IOrder>("Order", OrderSchema);
