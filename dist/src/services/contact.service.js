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
exports.createContactService = void 0;
const contact_model_1 = require("../models/contact.model"); // Import the contact model
const createContactService = (data) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const contact = new contact_model_1.Contact({
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            referral: data.referral || "",
            message: data.message,
        });
        // Save the contact form data to the database
        return yield contact.save();
    }
    catch (error) {
        throw new Error(`Error saving contact data: ${error.message}`);
    }
});
exports.createContactService = createContactService;
