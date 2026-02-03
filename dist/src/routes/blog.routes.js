"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const blog_controller_1 = require("../controllers/blog.controller");
const upload_middleware_1 = require("../middlewares/upload.middleware");
const router = express_1.default.Router();
// Blog Post Routes
router.post('/blog/posts', blog_controller_1.createPost);
router.post('/blog/upload-image', upload_middleware_1.uploadBlogImageMiddleware, blog_controller_1.uploadBlogImage);
router.get('/blog/posts', blog_controller_1.getAllPosts);
router.get('/blog/posts/:id', blog_controller_1.getPostById);
router.get('/blog/posts/slug/:slug', blog_controller_1.getPostBySlug);
router.put('/blog/posts/:id', blog_controller_1.updatePost);
router.patch('/blog/posts/:id/content', blog_controller_1.updatePostContent);
router.patch('/blog/posts/:id/publish', blog_controller_1.publishPost);
router.delete('/blog/posts/:id', blog_controller_1.deletePost);
// Category Routes
router.post('/blog/categories', blog_controller_1.createCategoryController);
router.get('/blog/categories', blog_controller_1.getAllCategories);
router.get('/blog/categories/:id', blog_controller_1.getCategoryByIdController);
router.put('/blog/categories/:id', blog_controller_1.updateCategoryController);
router.delete('/blog/categories/:id', blog_controller_1.deleteCategoryController);
exports.default = router;
