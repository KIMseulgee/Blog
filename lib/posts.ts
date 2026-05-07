import fs from "fs";
import path from "path";
import matter from "gray-matter";

const postsDirectory = path.join(process.cwd(), "posts");
const orderFile = path.join(process.cwd(), "data/post-order.json");

function getCustomOrder(): string[] {
  if (!fs.existsSync(orderFile)) return [];
  try { return JSON.parse(fs.readFileSync(orderFile, "utf8")).order ?? []; }
  catch { return []; }
}

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  tags: string[];
  description: string;
  thumbnail?: string;
}

export interface Post extends PostMeta {
  content: string;
}

export function getAllPosts(): PostMeta[] {
  if (!fs.existsSync(postsDirectory)) {
    return [];
  }

  const fileNames = fs.readdirSync(postsDirectory).filter((f) => f.endsWith(".mdx"));

  const posts = fileNames.map((fileName) => {
    const slug = fileName.replace(/\.mdx$/, "");
    const fullPath = path.join(postsDirectory, fileName);
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data } = matter(fileContents);

    return {
      slug,
      title: data.title ?? slug,
      date: data.date ?? "",
      tags: data.tags ?? [],
      description: data.description ?? "",
      thumbnail: data.thumbnail ?? null,
    } as PostMeta;
  });

  const order = getCustomOrder();
  if (order.length === 0) return posts.sort((a, b) => (a.date < b.date ? 1 : -1));

  const orderMap = new Map(order.map((slug, i) => [slug, i]));
  return posts.sort((a, b) => {
    const ai = orderMap.has(a.slug) ? orderMap.get(a.slug)! : order.length;
    const bi = orderMap.has(b.slug) ? orderMap.get(b.slug)! : order.length;
    if (ai !== bi) return ai - bi;
    return a.date < b.date ? 1 : -1; // 순서 없는 항목은 날짜순
  });
}

export function getPostBySlug(slug: string): Post | null {
  const fullPath = path.join(postsDirectory, `${slug}.mdx`);

  if (!fs.existsSync(fullPath)) {
    return null;
  }

  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(fileContents);

  return {
    slug,
    title: data.title ?? slug,
    date: data.date ?? "",
    tags: data.tags ?? [],
    description: data.description ?? "",
    thumbnail: data.thumbnail ?? null,
    content,
  };
}

export function getAllTags(): { tag: string; count: number }[] {
  const posts = getAllPosts();
  const tagCounts: Record<string, number> = {};

  posts.forEach((post) => {
    post.tags.forEach((tag) => {
      tagCounts[tag] = (tagCounts[tag] ?? 0) + 1;
    });
  });

  return Object.entries(tagCounts)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count);
}

export function getPostsByTag(tag: string): PostMeta[] {
  return getAllPosts().filter((post) =>
    post.tags.some((t) => t.toLowerCase() === tag.toLowerCase())
  );
}
