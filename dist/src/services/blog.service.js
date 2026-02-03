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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteCategory = exports.updateCategory = exports.getCategoryById = exports.getCategories = exports.createCategory = exports.incrementViewCount = exports.togglePublishStatus = exports.deleteBlogPost = exports.updateBlogPostContent = exports.updateBlogPost = exports.getBlogPostBySlug = exports.getBlogPostById = exports.getBlogPosts = exports.createBlogPost = void 0;
const blog_model_1 = __importDefault(require("../models/blog.model"));
const category_model_1 = __importDefault(require("../models/category.model"));
// Generate unique slug
const generateUniqueSlug = (title, existingId) => __awaiter(void 0, void 0, void 0, function* () {
    const baseSlug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    let slug = baseSlug;
    let counter = 1;
    while (true) {
        const existingPost = yield blog_model_1.default.findOne({ slug, _id: { $ne: existingId } });
        if (!existingPost) {
            break;
        }
        slug = `${baseSlug}-${counter}`;
        counter++;
    }
    return slug;
});
// Create a new blog post
const createBlogPost = (postData) => __awaiter(void 0, void 0, void 0, function* () {
    const { title, author, slug, status, excerpt, featuredImage, seoMeta, content, categories, tags } = postData;
    // Generate slug if not provided
    // If no title, use a default title for slug generation
    const titleForSlug = title || `untitled-post-${Date.now()}`;
    const postSlug = slug || (yield generateUniqueSlug(titleForSlug));
    // Validate categories if provided
    if (categories && categories.length > 0) {
        const validCategories = yield category_model_1.default.find({ _id: { $in: categories } });
        if (validCategories.length !== categories.length) {
            throw new Error('One or more categories are invalid');
        }
    }
    const blogPost = new blog_model_1.default({
        title: title || undefined,
        slug: postSlug,
        author: author || undefined,
        status: status || 'draft',
        excerpt,
        featuredImage,
        seoMeta,
        content: content || [],
        categories: categories || [],
        tags: tags || [],
        publishedAt: status === 'published' ? new Date() : undefined,
    });
    return yield blogPost.save();
});
exports.createBlogPost = createBlogPost;
// Get all blog posts with filters
const getBlogPosts = (filters) => __awaiter(void 0, void 0, void 0, function* () {
    const { status, author, category, tag, search, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc', } = filters;
    const query = {};
    if (status) {
        query.status = status;
    }
    if (author) {
        query.author = author;
    }
    if (category) {
        query.categories = category;
    }
    if (tag) {
        query.tags = tag;
    }
    // Enhanced search functionality - search in title, excerpt, tags, and content
    if (search) {
        const searchRegex = new RegExp(search, 'i'); // Case-insensitive search
        query.$or = [
            { title: searchRegex },
            { excerpt: searchRegex },
            { tags: { $in: [searchRegex] } },
            { 'content.data.text': searchRegex }, // Search in paragraph and heading blocks
        ];
    }
    const skip = (page - 1) * limit;
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
    const posts = yield blog_model_1.default.find(query)
        .populate('author', 'firstName lastName email')
        .populate('categories', 'name slug')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec();
    const total = yield blog_model_1.default.countDocuments(query);
    return {
        posts,
        total,
        page,
        totalPages: Math.ceil(total / limit),
    };
});
exports.getBlogPosts = getBlogPosts;
// Get blog post by ID
const getBlogPostById = (postId) => __awaiter(void 0, void 0, void 0, function* () {
    return yield blog_model_1.default.findById(postId)
        .populate('author', 'firstName lastName email')
        .populate('categories', 'name slug')
        .exec();
});
exports.getBlogPostById = getBlogPostById;
// Get blog post by slug
const getBlogPostBySlug = (slug) => __awaiter(void 0, void 0, void 0, function* () {
    return yield blog_model_1.default.findOne({ slug, status: 'published' })
        .populate('author', 'firstName lastName email')
        .populate('categories', 'name slug')
        .exec();
});
exports.getBlogPostBySlug = getBlogPostBySlug;
// Update blog post
const updateBlogPost = (postId, updateData) => __awaiter(void 0, void 0, void 0, function* () {
    const post = yield blog_model_1.default.findById(postId);
    if (!post) {
        throw new Error('Blog post not found');
    }
    // Generate new slug if title changed
    if (updateData.title !== undefined && updateData.title !== post.title) {
        if (updateData.title) {
            updateData.slug = yield generateUniqueSlug(updateData.title, postId);
        }
        else {
            // If title is being removed, generate a slug from timestamp
            updateData.slug = yield generateUniqueSlug(`untitled-post-${Date.now()}`, postId);
        }
    }
    // Validate categories if provided
    if (updateData.categories && updateData.categories.length > 0) {
        const validCategories = yield category_model_1.default.find({ _id: { $in: updateData.categories } });
        if (validCategories.length !== updateData.categories.length) {
            throw new Error('One or more categories are invalid');
        }
    }
    // Update publishedAt if status changed to published
    const mongoUpdateData = Object.assign({}, updateData);
    if (updateData.status === 'published' && post.status !== 'published') {
        mongoUpdateData.publishedAt = new Date();
    }
    const updatedPost = yield blog_model_1.default.findByIdAndUpdate(postId, mongoUpdateData, { new: true })
        .populate('author', 'firstName lastName email')
        .populate('categories', 'name slug')
        .exec();
    return updatedPost;
});
exports.updateBlogPost = updateBlogPost;
// Update only content blocks (for drag-and-drop reordering)
const updateBlogPostContent = (postId, content) => __awaiter(void 0, void 0, void 0, function* () {
    const post = yield blog_model_1.default.findById(postId);
    if (!post) {
        throw new Error('Blog post not found');
    }
    post.content = content;
    const updatedPost = yield post.save();
    return yield blog_model_1.default.findById(updatedPost._id)
        .populate('author', 'firstName lastName email')
        .populate('categories', 'name slug')
        .exec();
});
exports.updateBlogPostContent = updateBlogPostContent;
// Delete blog post
const deleteBlogPost = (postId) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield blog_model_1.default.findByIdAndDelete(postId);
    return !!result;
});
exports.deleteBlogPost = deleteBlogPost;
// Publish/Unpublish blog post
const togglePublishStatus = (postId, status) => __awaiter(void 0, void 0, void 0, function* () {
    const updateData = { status };
    if (status === 'published') {
        updateData.publishedAt = new Date();
    }
    const updatedPost = yield blog_model_1.default.findByIdAndUpdate(postId, updateData, { new: true })
        .populate('author', 'firstName lastName email')
        .populate('categories', 'name slug')
        .exec();
    return updatedPost;
});
exports.togglePublishStatus = togglePublishStatus;
// Increment view count
const incrementViewCount = (postId) => __awaiter(void 0, void 0, void 0, function* () {
    yield blog_model_1.default.findByIdAndUpdate(postId, { $inc: { viewCount: 1 } });
});
exports.incrementViewCount = incrementViewCount;
// Category Services
const createCategory = (categoryData) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, slug, description } = categoryData;
    const category = new category_model_1.default({
        name,
        slug,
        description,
    });
    return yield category.save();
});
exports.createCategory = createCategory;
const getCategories = () => __awaiter(void 0, void 0, void 0, function* () {
    return yield category_model_1.default.find().sort({ name: 1 }).exec();
});
exports.getCategories = getCategories;
const getCategoryById = (categoryId) => __awaiter(void 0, void 0, void 0, function* () {
    return yield category_model_1.default.findById(categoryId).exec();
});
exports.getCategoryById = getCategoryById;
const updateCategory = (categoryId, updateData) => __awaiter(void 0, void 0, void 0, function* () {
    return yield category_model_1.default.findByIdAndUpdate(categoryId, updateData, { new: true }).exec();
});
exports.updateCategory = updateCategory;
const deleteCategory = (categoryId) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield category_model_1.default.findByIdAndDelete(categoryId);
    return !!result;
});
exports.deleteCategory = deleteCategory;
