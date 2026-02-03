// Blog Content Block Types
export type ContentBlockType = 
  | 'heading' 
  | 'paragraph' 
  | 'image' 
  | 'table' 
  | 'html' 
  | 'list' 
  | 'quote' 
  | 'code' 
  | 'video' 
  | 'gallery' 
  | 'spacer' 
  | 'divider'
  | 'tableOfContents';

export type PostStatus = 'draft' | 'published' | 'archived';

// Content Block Data Interfaces
export interface HeadingBlockData {
  level: 1 | 2 | 3 | 4 | 5 | 6;
  text: string;
  alignment?: 'left' | 'center' | 'right';
}

export interface ParagraphBlockData {
  text: string;
  alignment?: 'left' | 'center' | 'right' | 'justify';
}

export interface ImageBlockData {
  url: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
  alignment?: 'left' | 'center' | 'right' | 'full';
}

export interface TableBlockData {
  headers: string[];
  rows: string[][];
  hasHeaderRow?: boolean;
  style?: 'default' | 'striped' | 'bordered';
}

export interface HtmlBlockData {
  rawHtml: string;
}

export interface ListBlockData {
  items: string[];
  ordered: boolean;
}

export interface QuoteBlockData {
  text: string;
  author?: string;
}

export interface CodeBlockData {
  code: string;
  language?: string;
}

export interface VideoBlockData {
  url: string;
  embedType?: 'youtube' | 'vimeo' | 'direct';
  caption?: string;
}

export interface GalleryBlockData {
  images: Array<{
    url: string;
    alt: string;
    caption?: string;
  }>;
  columns?: number;
}

export interface SpacerBlockData {
  height: number;
}

export interface DividerBlockData {
  style?: 'solid' | 'dashed' | 'dotted';
}

export interface TableOfContentsBlockData {
  title?: string;
  includeLevels: number[]; // e.g., [1, 2, 3] to include H1, H2, H3
  depth?: number; // Maximum depth for nested items
  showNumbers?: boolean;
}

// Union type for all block data
export type ContentBlockData = 
  | HeadingBlockData
  | ParagraphBlockData
  | ImageBlockData
  | TableBlockData
  | HtmlBlockData
  | ListBlockData
  | QuoteBlockData
  | CodeBlockData
  | VideoBlockData
  | GalleryBlockData
  | SpacerBlockData
  | DividerBlockData
  | TableOfContentsBlockData;

// Content Block Interface
export interface ContentBlock {
  id: string;
  type: ContentBlockType;
  order: number;
  data: ContentBlockData;
  styles?: {
    backgroundColor?: string;
    textColor?: string;
    padding?: string;
    margin?: string;
    [key: string]: any;
  };
}

// SEO Meta Interface
export interface SEOMeta {
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  ogImage?: string;
  canonicalUrl?: string;
}

// Blog Post Interface
export interface IBlogPost {
  title?: string;
  slug: string;
  author: any; // ObjectId or IUser
  status: PostStatus;
  publishedAt?: Date;
  excerpt?: string;
  featuredImage?: string;
  seoMeta?: SEOMeta;
  content: ContentBlock[];
  categories?: any[]; // ObjectId[] or ICategory[]
  tags?: string[];
  viewCount?: number;
  createdAt?: Date;
  updatedAt?: Date;
}
