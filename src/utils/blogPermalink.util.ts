/**
 * Public URL for a post: {PUBLIC_SITE_URL}/{optional path}/{slug}
 * - PUBLIC_SITE_URL: e.g. https://limearteart.com (falls back to FRONT_END_URL)
 * - BLOG_PUBLIC_PATH_PREFIX: path segment(s) before slug; empty = site root (e.g. /new)
 *   Default "blog" → https://example.com/blog/my-post
 */

function normalizeBaseUrl(): string {
  const raw =
    process.env.PUBLIC_SITE_URL || process.env.FRONT_END_URL || 'http://localhost:5173';
  return raw.replace(/\/+$/, '');
}

/** Trim slashes; empty string means permalink is {base}/{slug} */
function pathPrefixSegments(): string {
  const raw = process.env.BLOG_PUBLIC_PATH_PREFIX;
  if (raw === undefined || raw === null) {
    return 'blog';
  }
  return raw.trim().replace(/^\/+|\/+$/g, '');
}

export function buildBlogPermalink(slug: string): string {
  const base = normalizeBaseUrl();
  const segments = pathPrefixSegments();
  const path = segments ? `${segments}/${slug}` : slug;
  return `${base}/${path}`;
}

/** Attach computed permalink for API responses (not stored in MongoDB). */
export function withPostPermalink<T extends { slug?: string }>(post: T | null): T | null {
  if (!post) {
    return post;
  }
  const plain =
    typeof (post as any).toObject === 'function'
      ? (post as any).toObject({ virtuals: true })
      : { ...(post as object) };

  const slug = plain.slug;
  if (typeof slug === 'string' && slug.length > 0) {
    (plain as T & { permalink: string }).permalink = buildBlogPermalink(slug);
  }

  return plain as T & { permalink?: string };
}

export function withPostsPermalink<T extends { slug?: string }>(posts: T[]): (T & { permalink?: string })[] {
  return posts.map((p) => withPostPermalink(p) as T & { permalink?: string });
}
