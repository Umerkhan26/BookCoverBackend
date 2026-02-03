import express from 'express';
import {
  createPost,
  getAllPosts,
  getPostById,
  getPostBySlug,
  updatePost,
  updatePostContent,
  deletePost,
  publishPost,
  uploadBlogImage,
  createCategoryController,
  getAllCategories,
  getCategoryByIdController,
  updateCategoryController,
  deleteCategoryController,
} from '../controllers/blog.controller';
import { uploadBlogImageMiddleware } from '../middlewares/upload.middleware';

const router = express.Router();

// Blog Post Routes
router.post('/blog/posts', createPost);
router.post('/blog/upload-image', uploadBlogImageMiddleware, uploadBlogImage);
router.get('/blog/posts', getAllPosts);
router.get('/blog/posts/:id', getPostById);
router.get('/blog/posts/slug/:slug', getPostBySlug);
router.put('/blog/posts/:id', updatePost);
router.patch('/blog/posts/:id/content', updatePostContent);
router.patch('/blog/posts/:id/publish', publishPost);
router.delete('/blog/posts/:id', deletePost);

// Category Routes
router.post('/blog/categories', createCategoryController);
router.get('/blog/categories', getAllCategories);
router.get('/blog/categories/:id', getCategoryByIdController);
router.put('/blog/categories/:id', updateCategoryController);
router.delete('/blog/categories/:id', deleteCategoryController);

export default router;
