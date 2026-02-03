import mongoose, { Schema, Document } from 'mongoose';
import { IUser } from './user.model';
import { ContentBlock, PostStatus, SEOMeta } from '../types/blog.types';

export interface IBlogPost extends Document {
  title?: string;
  slug: string;
  author?: IUser | mongoose.Types.ObjectId;
  status: PostStatus;
  publishedAt?: Date;
  excerpt?: string;
  featuredImage?: string;
  seoMeta?: SEOMeta;
  content: ContentBlock[];
  categories?: mongoose.Types.ObjectId[];
  tags?: string[];
  viewCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// SEO Meta Schema
const seoMetaSchema = new Schema(
  {
    metaTitle: { type: String, trim: true },
    metaDescription: { type: String, trim: true },
    keywords: [{ type: String, trim: true }],
    ogImage: { type: String, trim: true },
    canonicalUrl: { type: String, trim: true },
  },
  { _id: false }
);

// Content Block Schema
const contentBlockSchema = new Schema(
  {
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
    data: { type: Schema.Types.Mixed, required: true },
    styles: { type: Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const blogPostSchema: Schema<IBlogPost> = new Schema(
  {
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
      type: Schema.Types.ObjectId,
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
        type: Schema.Types.ObjectId,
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
  },
  {
    timestamps: true,
  }
);

// Generate slug from title before saving
blogPostSchema.pre<IBlogPost>('save', function (next) {
  if (!this.slug) {
    if (this.title) {
      const baseSlug = this.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      this.slug = baseSlug;
    } else {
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

export const BlogPost = mongoose.model<IBlogPost>('BlogPost', blogPostSchema);
export default BlogPost;
