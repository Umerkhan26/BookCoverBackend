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
exports.createContact = void 0;
const contact_service_1 = require("../services/contact.service"); // Import service
const createContact = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { firstName, lastName, email, referral, message } = req.body;
        // Validation
        if (!firstName || !lastName || !email || !message) {
            res.status(400).json({ message: "First Name, Last Name, Email, and Message are required." });
            return;
        }
        // Call service to handle the data submission
        const contactData = yield (0, contact_service_1.createContactService)({ firstName, lastName, email, referral, message });
        res.status(201).json({ message: "Contact form submitted successfully.", contactData });
    }
    catch (error) {
        res.status(500).json({ message: "Error submitting contact form.", error: error.message });
    }
});
exports.createContact = createContact;
