import { Request, Response } from 'express';
import {
  createBlogPost,
  getBlogPosts,
  getBlogPostById,
  getBlogPostBySlug,
  updateBlogPost,
  updateBlogPostContent,
  deleteBlogPost,
  togglePublishStatus,
  incrementViewCount,
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from '../services/blog.service';
import { AuthRequest } from '../types/AuthRequest.types';

// Create a new blog post
export const createPost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      title,
      slug,
      status,
      excerpt,
      featuredImage,
      seoMeta,
      content,
      categories,
      tags,
    } = req.body;

    const post = await createBlogPost({
      title: title || undefined,
      // author is optional for now (public blog module); later we can enforce roles
      author: (req.user as any)?._id?.toString?.(),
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
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      message: error.message || 'Error creating blog post',
    });
  }
};

// Upload blog image (Cloudinary)
export const uploadBlogImage = async (req: Request, res: Response): Promise<void> => {
  try {
    const file = (req as any).file as Express.Multer.File | undefined;
    if (!file) {
      res.status(400).json({ message: 'No image file provided' });
      return;
    }

    // multer-storage-cloudinary typically provides `path` as the hosted URL
    const url = (file as any).path || (file as any).secure_url;
    if (!url) {
      res.status(500).json({ message: 'Upload succeeded but URL is missing' });
      return;
    }

    res.status(200).json({ message: 'Image uploaded successfully', url });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to upload image' });
  }
};

// Get all blog posts
export const getAllPosts = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      status,
      author,
      category,
      tag,
      search,
      page = '1',
      limit = '10',
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const result = await getBlogPosts({
      status: status as any,
      author: author as string,
      category: category as string,
      tag: tag as string,
      search: search as string,
      page: parseInt(page as string),
      limit: parseInt(limit as string),
      sortBy: sortBy as string,
      sortOrder: sortOrder as 'asc' | 'desc',
    });

    res.status(200).json({
      message: 'Blog posts fetched successfully',
      ...result,
    });
  } catch (error: any) {
    res.status(500).json({
      message: error.message || 'Error fetching blog posts',
    });
  }
};

// Get blog post by ID
export const getPostById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const idParam: string = Array.isArray(id) ? (id[0] as string) : (id as string);
    const post = await getBlogPostById(idParam);

    if (!post) {
      res.status(404).json({ message: 'Blog post not found' });
      return;
    }

    res.status(200).json({
      message: 'Blog post fetched successfully',
      post,
    });
  } catch (error: any) {
    res.status(500).json({
      message: error.message || 'Error fetching blog post',
    });
  }
};

// Get blog post by slug (public endpoint)
export const getPostBySlug = async (req: Request, res: Response): Promise<void> => {
  try {
    const { slug } = req.params;
    const slugParam: string = Array.isArray(slug) ? (slug[0] as string) : (slug as string);
    const post = await getBlogPostBySlug(slugParam);

    if (!post) {
      res.status(404).json({ message: 'Blog post not found' });
      return;
    }

    // Increment view count
    await incrementViewCount((post as any)._id.toString());

    res.status(200).json({
      message: 'Blog post fetched successfully',
      post,
    });
  } catch (error: any) {
    res.status(500).json({
      message: error.message || 'Error fetching blog post',
    });
  }
};

// Update blog post
export const updatePost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const idParam: string = Array.isArray(id) ? (id[0] as string) : (id as string);
    const post = await getBlogPostById(idParam);

    if (!post) {
      res.status(404).json({ message: 'Blog post not found' });
      return;
    }

    // Public mode for now: no auth/role checks

    const {
      title,
      slug,
      status,
      excerpt,
      featuredImage,
      seoMeta,
      content,
      categories,
      tags,
    } = req.body;

    const updatedPost = await updateBlogPost(idParam, {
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
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      message: error.message || 'Error updating blog post',
    });
  }
};

// Update only content blocks (for drag-and-drop)
export const updatePostContent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const idParam: string = Array.isArray(id) ? (id[0] as string) : (id as string);
    const { content } = req.body;

    if (!content || !Array.isArray(content)) {
      res.status(400).json({ message: 'Content array is required' });
      return;
    }

    const post = await getBlogPostById(idParam);

    if (!post) {
      res.status(404).json({ message: 'Blog post not found' });
      return;
    }

    // Public mode for now: no auth/role checks

    const updatedPost = await updateBlogPostContent(idParam, content);

    res.status(200).json({
      message: 'Blog post content updated successfully',
      post: updatedPost,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      message: error.message || 'Error updating blog post content',
    });
  }
};

// Delete blog post
export const deletePost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const idParam: string = Array.isArray(id) ? (id[0] as string) : (id as string);
    const post = await getBlogPostById(idParam);

    if (!post) {
      res.status(404).json({ message: 'Blog post not found' });
      return;
    }

    // Public mode for now: no auth/role checks

    const deleted = await deleteBlogPost(idParam);

    if (!deleted) {
      res.status(404).json({ message: 'Blog post not found' });
      return;
    }

    res.status(200).json({
      message: 'Blog post deleted successfully',
    });
  } catch (error: any) {
    res.status(500).json({
      message: error.message || 'Error deleting blog post',
    });
  }
};

// Publish/Unpublish blog post
export const publishPost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const idParam: string = Array.isArray(id) ? (id[0] as string) : (id as string);
    const { status } = req.body;

    if (!status || !['draft', 'published', 'archived'].includes(status)) {
      res.status(400).json({ message: 'Valid status is required (draft, published, archived)' });
      return;
    }

    const post = await getBlogPostById(idParam);

    if (!post) {
      res.status(404).json({ message: 'Blog post not found' });
      return;
    }

    // Public mode for now: no auth/role checks

    const updatedPost = await togglePublishStatus(idParam, status);

    res.status(200).json({
      message: `Blog post ${status === 'published' ? 'published' : 'unpublished'} successfully`,
      post: updatedPost,
    });
  } catch (error: any) {
    res.status(500).json({
      message: error.message || 'Error updating blog post status',
    });
  }
};

// Category Controllers
export const createCategoryController = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, slug, description } = req.body;

    if (!name) {
      res.status(400).json({ message: 'Category name is required' });
      return;
    }

    const category = await createCategory({ name, slug, description });

    res.status(201).json({
      message: 'Category created successfully',
      category,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      message: error.message || 'Error creating category',
    });
  }
};

export const getAllCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = await getCategories();

    res.status(200).json({
      message: 'Categories fetched successfully',
      categories,
    });
  } catch (error: any) {
    res.status(500).json({
      message: error.message || 'Error fetching categories',
    });
  }
};

export const getCategoryByIdController = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const idParam: string = Array.isArray(id) ? (id[0] as string) : (id as string);
    const category = await getCategoryById(idParam);

    if (!category) {
      res.status(404).json({ message: 'Category not found' });
      return;
    }

    res.status(200).json({
      message: 'Category fetched successfully',
      category,
    });
  } catch (error: any) {
    res.status(500).json({
      message: error.message || 'Error fetching category',
    });
  }
};

export const updateCategoryController = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const idParam: string = Array.isArray(id) ? (id[0] as string) : (id as string);
    const { name, description } = req.body;

    const updatedCategory = await updateCategory(idParam, { name, description });

    if (!updatedCategory) {
      res.status(404).json({ message: 'Category not found' });
      return;
    }

    res.status(200).json({
      message: 'Category updated successfully',
      category: updatedCategory,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      message: error.message || 'Error updating category',
    });
  }
};

export const deleteCategoryController = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const idParam: string = Array.isArray(id) ? (id[0] as string) : (id as string);
    const deleted = await deleteCategory(idParam);

    if (!deleted) {
      res.status(404).json({ message: 'Category not found' });
      return;
    }

    res.status(200).json({
      message: 'Category deleted successfully',
    });
  } catch (error: any) {
    res.status(500).json({
      message: error.message || 'Error deleting category',
    });
  }
};
