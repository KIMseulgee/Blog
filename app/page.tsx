import { getAllPosts, getAllTags } from "@/lib/posts";
import BlogHome from "@/components/BlogHome";

export default function Home() {
  const posts = getAllPosts();
  const allTags = getAllTags().slice(0, 3).map((t) => t.tag);

  return <BlogHome posts={posts} allTags={allTags} />;
}
