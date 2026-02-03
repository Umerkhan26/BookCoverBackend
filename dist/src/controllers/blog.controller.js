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
exports.deleteCategoryController = exports.updateCategoryController = exports.getCategoryByIdController = exports.getAllCategories = exports.createCategoryController = exports.publishPost = exports.deletePost = exports.updatePostContent = exports.updatePost = exports.getPostBySlug = exports.getPostById = exports.getAllPosts = exports.uploadBlogImage = exports.createPost = void 0;
const blog_service_1 = require("../services/blog.service");
// Create a new blog post
const createPost = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    try {
        const { title, slug, status, excerpt, featuredImage, seoMeta, content, categories, tags, } = req.body;
        const post = yield (0, blog_service_1.createBlogPost)({
            title: title || undefined,
            // author is optional for now (public blog module); later we can enforce roles
            author: (_c = (_b = (_a = req.user) === null || _a === void 0 ? void 0 : _a._id) === null || _b === void 0 ? void 0 : _b.toString) === null || _c === void 0 ? void 0 : _c.call(_b),
            slug,
            status,
            excerpt,
            featuredImage,
            seoMeta,
            content,
            categories,
            tags,
        });
        res.status(201).json({
            message: 'Blog post created successfully',
            post,
        });
    }
    catch (error) {
        res.status(error.statusCode || 500).json({
            message: error.message || 'Error creating blog post',
        });
    }
});
exports.createPost = createPost;
// Upload blog image (Cloudinary)
const uploadBlogImage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const file = req.file;
        if (!file) {
            res.status(400).json({ message: 'No image file provided' });
            return;
        }
        // multer-storage-cloudinary typically provides `path` as the hosted URL
        const url = file.path || file.secure_url;
        if (!url) {
            res.status(500).json({ message: 'Upload succeeded but URL is missing' });
            return;
        }
        res.status(200).json({ message: 'Image uploaded successfully', url });
    }
    catch (error) {
        res.status(500).json({ message: error.message || 'Failed to upload image' });
    }
});
exports.uploadBlogImage = uploadBlogImage;
// Get all blog posts
const getAllPosts = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { status, author, category, tag, search, page = '1', limit = '10', sortBy = 'createdAt', sortOrder = 'desc', } = req.query;
        const result = yield (0, blog_service_1.getBlogPosts)({
            status: status,
            author: author,
            category: category,
            tag: tag,
            search: search,
            page: parseInt(page),
            limit: parseInt(limit),
            sortBy: sortBy,
            sortOrder: sortOrder,
        });
        res.status(200).json(Object.assign({ message: 'Blog posts fetched successfully' }, result));
    }
    catch (error) {
        res.status(500).json({
            message: error.message || 'Error fetching blog posts',
        });
    }
});
exports.getAllPosts = getAllPosts;
// Get blog post by ID
const getPostById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const post = yield (0, blog_service_1.getBlogPostById)(id);
        if (!post) {
            res.status(404).json({ message: 'Blog post not found' });
            return;
        }
        res.status(200).json({
            message: 'Blog post fetched successfully',
            post,
        });
    }
    catch (error) {
        res.status(500).json({
            message: error.message || 'Error fetching blog post',
        });
    }
});
exports.getPostById = getPostById;
// Get blog post by slug (public endpoint)
const getPostBySlug = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { slug } = req.params;
        const post = yield (0, blog_service_1.getBlogPostBySlug)(slug);
        if (!post) {
            res.status(404).json({ message: 'Blog post not found' });
            return;
        }
        // Increment view count
        yield (0, blog_service_1.incrementViewCount)(post._id.toString());
        res.status(200).json({
            message: 'Blog post fetched successfully',
            post,
        });
    }
    catch (error) {
        res.status(500).json({
            message: error.message || 'Error fetching blog post',
        });
    }
});
exports.getPostBySlug = getPostBySlug;
// Update blog post
const updatePost = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const post = yield (0, blog_service_1.getBlogPostById)(id);
        if (!post) {
            res.status(404).json({ message: 'Blog post not found' });
            return;
        }
        // Public mode for now: no auth/role checks
        const { title, slug, status, excerpt, featuredImage, seoMeta, content, categories, tags, } = req.body;
        const updatedPost = yield (0, blog_service_1.updateBlogPost)(id, {
            title,
            slug,
            status,
            excerpt,
            featuredImage,
            seoMeta,
            content,
            categories,
            tags,
        });
        res.status(200).json({
            message: 'Blog post updated successfully',
            post: updatedPost,
        });
    }
    catch (error) {
        res.status(error.statusCode || 500).json({
            message: error.message || 'Error updating blog post',
        });
    }
});
exports.updatePost = updatePost;
// Update only content blocks (for drag-and-drop)
const updatePostContent = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const { content } = req.body;
        if (!content || !Array.isArray(content)) {
            res.status(400).json({ message: 'Content array is required' });
            return;
        }
        const post = yield (0, blog_service_1.getBlogPostById)(id);
        if (!post) {
            res.status(404).json({ message: 'Blog post not found' });
            return;
        }
        // Public mode for now: no auth/role checks
        const updatedPost = yield (0, blog_service_1.updateBlogPostContent)(id, content);
        res.status(200).json({
            message: 'Blog post content updated successfully',
            post: updatedPost,
        });
    }
    catch (error) {
        res.status(error.statusCode || 500).json({
            message: error.message || 'Error updating blog post content',
        });
    }
});
exports.updatePostContent = updatePostContent;
// Delete blog post
const deletePost = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const post = yield (0, blog_service_1.getBlogPostById)(id);
        if (!post) {
            res.status(404).json({ message: 'Blog post not found' });
            return;
        }
        // Public mode for now: no auth/role checks
        const deleted = yield (0, blog_service_1.deleteBlogPost)(id);
        if (!deleted) {
            res.status(404).json({ message: 'Blog post not found' });
            return;
        }
        res.status(200).json({
            message: 'Blog post deleted successfully',
        });
    }
    catch (error) {
        res.status(500).json({
            message: error.message || 'Error deleting blog post',
        });
    }
});
exports.deletePost = deletePost;
// Publish/Unpublish blog post
const publishPost = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const { status } = req.body;
        if (!status || !['draft', 'published', 'archived'].includes(status)) {
            res.status(400).json({ message: 'Valid status is required (draft, published, archived)' });
            return;
        }
        const post = yield (0, blog_service_1.getBlogPostById)(id);
        if (!post) {
            res.status(404).json({ message: 'Blog post not found' });
            return;
        }
        // Public mode for now: no auth/role checks
        const updatedPost = yield (0, blog_service_1.togglePublishStatus)(id, status);
        res.status(200).json({
            message: `Blog post ${status === 'published' ? 'published' : 'unpublished'} successfully`,
            post: updatedPost,
        });
    }
    catch (error) {
        res.status(500).json({
            message: error.message || 'Error updating blog post status',
        });
    }
});
exports.publishPost = publishPost;
// Category Controllers
const createCategoryController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, slug, description } = req.body;
        if (!name) {
            res.status(400).json({ message: 'Category name is required' });
            return;
        }
        const category = yield (0, blog_service_1.createCategory)({ name, slug, description });
        res.status(201).json({
            message: 'Category created successfully',
            category,
        });
    }
    catch (error) {
        res.status(error.statusCode || 500).json({
            message: error.message || 'Error creating category',
        });
    }
});
exports.createCategoryController = createCategoryController;
const getAllCategories = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const categories = yield (0, blog_service_1.getCategories)();
        res.status(200).json({
            message: 'Categories fetched successfully',
            categories,
        });
    }
    catch (error) {
        res.status(500).json({
            message: error.message || 'Error fetching categories',
        });
    }
});
exports.getAllCategories = getAllCategories;
const getCategoryByIdController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const category = yield (0, blog_service_1.getCategoryById)(id);
        if (!category) {
            res.status(404).json({ message: 'Category not found' });
            return;
        }
        res.status(200).json({
            message: 'Category fetched successfully',
            category,
        });
    }
    catch (error) {
        res.status(500).json({
            message: error.message || 'Error fetching category',
        });
    }
});
exports.getCategoryByIdController = getCategoryByIdController;
const updateCategoryController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const { name, description } = req.body;
        const updatedCategory = yield (0, blog_service_1.updateCategory)(id, { name, description });
        if (!updatedCategory) {
            res.status(404).json({ message: 'Category not found' });
            return;
        }
        res.status(200).json({
            message: 'Category updated successfully',
            category: updatedCategory,
        });
    }
    catch (error) {
        res.status(error.statusCode || 500).json({
            message: error.message || 'Error updating category',
        });
    }
});
exports.updateCategoryController = updateCategoryController;
const deleteCategoryController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const deleted = yield (0, blog_service_1.deleteCategory)(id);
        if (!deleted) {
            res.status(404).json({ message: 'Category not found' });
            return;
        }
        res.status(200).json({
            message: 'Category deleted successfully',
        });
    }
    catch (error) {
        res.status(500).json({
            message: error.message || 'Error deleting category',
        });
    }
});
exports.deleteCategoryController = deleteCategoryController;
