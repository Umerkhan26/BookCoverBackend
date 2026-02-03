"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.BlogPost = void 0;
const mongoose_1 = __importStar(require("mongoose"));
// SEO Meta Schema
const seoMetaSchema = new mongoose_1.Schema({
    metaTitle: { type: String, trim: true },
    metaDescription: { type: String, trim: true },
    keywords: [{ type: String, trim: true }],
    ogImage: { type: String, trim: true },
    canonicalUrl: { type: String, trim: true },
}, { _id: false });
// Content Block Schema
const contentBlockSchema = new mongoose_1.Schema({
    id: { type: String, required: true },
    type: {
        type: String,
        required: true,
        enum: [
            'heading',
            'paragraph',
            'image',
            'table',
            'html',
            'list',
            'quote',
            'code',
            'video',
            'gallery',
            'spacer',
            'divider',
            'tableOfContents',
        ],
    },
    order: { type: Number, required: true },
    data: { type: mongoose_1.Schema.Types.Mixed, required: true },
    styles: { type: mongoose_1.Schema.Types.Mixed, default: {} },
}, { _id: false });
const blogPostSchema = new mongoose_1.Schema({
    title: {
        type: String,
        required: false,
        trim: true,
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    author: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: false,
    },
    status: {
        type: String,
        enum: ['draft', 'published', 'archived'],
        default: 'draft',
    },
    publishedAt: {
        type: Date,
    },
    excerpt: {
        type: String,
        trim: true,
    },
    featuredImage: {
        type: String,
        trim: true,
    },
    seoMeta: {
        type: seoMetaSchema,
    },
    content: {
        type: [contentBlockSchema],
        default: [],
    },
    categories: [
        {
            type: mongoose_1.Schema.Types.ObjectId,
            ref: 'Category',
        },
    ],
    tags: [
        {
            type: String,
            trim: true,
        },
    ],
    viewCount: {
        type: Number,
        default: 0,
    },
}, {
    timestamps: true,
});
// Generate slug from title before saving
blogPostSchema.pre('save', function (next) {
    if (!this.slug) {
        if (this.title) {
            const baseSlug = this.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            this.slug = baseSlug;
        }
        else {
            // Generate slug from timestamp if no title
            this.slug = `untitled-post-${Date.now()}`;
        }
    }
    next();
});
// Index for search functionality
blogPostSchema.index({ title: 'text', excerpt: 'text', tags: 'text' });
blogPostSchema.index({ slug: 1 });
blogPostSchema.index({ status: 1 });
blogPostSchema.index({ author: 1 });
blogPostSchema.index({ createdAt: -1 });
exports.BlogPost = mongoose_1.default.model('BlogPost', blogPostSchema);
exports.default = exports.BlogPost;
