import BlogPost, { IBlogPost } from '../models/blog.model';
import Category from '../models/category.model';
import { ContentBlock, PostStatus } from '../types/blog.types';

// Generate unique slug
const generateUniqueSlug = async (title: string, existingId?: string): Promise<string> => {
  const baseSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  
  let slug = baseSlug;
  let counter = 1;
  
  while (true) {
    const existingPost = await BlogPost.findOne({ slug, _id: { $ne: existingId } });
    if (!existingPost) {
      break;
    }
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
  
  return slug;
};

// Create a new blog post
export const createBlogPost = async (postData: {
  title?: string;
  author?: string;
  slug?: string;
  status?: PostStatus;
  excerpt?: string;
  featuredImage?: string;
  seoMeta?: any;
  content?: ContentBlock[];
  categories?: string[];
  tags?: string[];
}): Promise<IBlogPost> => {
  const { title, author, slug, status, excerpt, featuredImage, seoMeta, content, categories, tags } = postData;

  // Generate slug if not provided
  // If no title, use a default title for slug generation
  const titleForSlug = title || `untitled-post-${Date.now()}`;
  const postSlug = slug || await generateUniqueSlug(titleForSlug);

  // Validate categories if provided
  if (categories && categories.length > 0) {
    const validCategories = await Category.find({ _id: { $in: categories } });
    if (validCategories.length !== categories.length) {
      throw new Error('One or more categories are invalid');
    }
  }

  const blogPost = new BlogPost({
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

  return await blogPost.save();
};

// Get all blog posts with filters
export const getBlogPosts = async (filters: {
  status?: PostStatus;
  author?: string;
  category?: string;
  tag?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}): Promise<{ posts: IBlogPost[]; total: number; page: number; totalPages: number }> => {
  const {
    status,
    author,
    category,
    tag,
    search,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = filters;

  const query: any = {};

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
  const sort: any = {};
  sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

  const posts = await BlogPost.find(query)
    .populate('author', 'firstName lastName email')
    .populate('categories', 'name slug')
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .exec();

  const total = await BlogPost.countDocuments(query);

  return {
    posts,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
};

// Get blog post by ID
export const getBlogPostById = async (postId: string): Promise<IBlogPost | null> => {
  return await BlogPost.findById(postId)
    .populate('author', 'firstName lastName email')
    .populate('categories', 'name slug')
    .exec();
};

// Get blog post by slug
export const getBlogPostBySlug = async (slug: string): Promise<IBlogPost | null> => {
  return await BlogPost.findOne({ slug, status: 'published' })
    .populate('author', 'firstName lastName email')
    .populate('categories', 'name slug')
    .exec();
};

// Update blog post
export const updateBlogPost = async (
  postId: string,
  updateData: {
    title?: string;
    slug?: string;
    status?: PostStatus;
    excerpt?: string;
    featuredImage?: string;
    seoMeta?: any;
    content?: ContentBlock[];
    categories?: string[];
    tags?: string[];
  }
): Promise<IBlogPost | null> => {
  const post = await BlogPost.findById(postId);
  if (!post) {
    throw new Error('Blog post not found');
  }

  // Generate new slug if title changed
  if (updateData.title !== undefined && updateData.title !== post.title) {
    if (updateData.title) {
      updateData.slug = await generateUniqueSlug(updateData.title, postId);
    } else {
      // If title is being removed, generate a slug from timestamp
      updateData.slug = await generateUniqueSlug(`untitled-post-${Date.now()}`, postId);
    }
  }

  // Validate categories if provided
  if (updateData.categories && updateData.categories.length > 0) {
    const validCategories = await Category.find({ _id: { $in: updateData.categories } });
    if (validCategories.length !== updateData.categories.length) {
      throw new Error('One or more categories are invalid');
    }
  }

  // Update publishedAt if status changed to published
  const mongoUpdateData: any = { ...updateData };
  if (updateData.status === 'published' && post.status !== 'published') {
    mongoUpdateData.publishedAt = new Date();
  }

  const updatedPost = await BlogPost.findByIdAndUpdate(postId, mongoUpdateData, { new: true })
    .populate('author', 'firstName lastName email')
    .populate('categories', 'name slug')
    .exec();

  return updatedPost;
};

// Update only content blocks (for drag-and-drop reordering)
export const updateBlogPostContent = async (
  postId: string,
  content: ContentBlock[]
): Promise<IBlogPost | null> => {
  const post = await BlogPost.findById(postId);
  if (!post) {
    throw new Error('Blog post not found');
  }

  post.content = content;
  const updatedPost = await post.save();

  return await BlogPost.findById(updatedPost._id)
    .populate('author', 'firstName lastName email')
    .populate('categories', 'name slug')
    .exec();
};

// Delete blog post
export const deleteBlogPost = async (postId: string): Promise<boolean> => {
  const result = await BlogPost.findByIdAndDelete(postId);
  return !!result;
};

// Publish/Unpublish blog post
export const togglePublishStatus = async (
  postId: string,
  status: PostStatus
): Promise<IBlogPost | null> => {
  const updateData: any = { status };
  
  if (status === 'published') {
    updateData.publishedAt = new Date();
  }

  const updatedPost = await BlogPost.findByIdAndUpdate(postId, updateData, { new: true })
    .populate('author', 'firstName lastName email')
    .populate('categories', 'name slug')
    .exec();

  return updatedPost;
};

// Increment view count
export const incrementViewCount = async (postId: string): Promise<void> => {
  await BlogPost.findByIdAndUpdate(postId, { $inc: { viewCount: 1 } });
};

// Category Services
export const createCategory = async (categoryData: {
  name: string;
  slug?: string;
  description?: string;
}): Promise<any> => {
  const { name, slug, description } = categoryData;

  const category = new Category({
    name,
    slug,
    description,
  });

  return await category.save();
};

export const getCategories = async (): Promise<any[]> => {
  return await Category.find().sort({ name: 1 }).exec();
};

export const getCategoryById = async (categoryId: string): Promise<any | null> => {
  return await Category.findById(categoryId).exec();
};

export const updateCategory = async (
  categoryId: string,
  updateData: { name?: string; description?: string }
): Promise<any | null> => {
  return await Category.findByIdAndUpdate(categoryId, updateData, { new: true }).exec();
};

export const deleteCategory = async (categoryId: string): Promise<boolean> => {
  const result = await Category.findByIdAndDelete(categoryId);
  return !!result;
};
