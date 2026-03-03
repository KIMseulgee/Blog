import type { Metadata } from "next";
import { getAllPosts } from "@/lib/posts";
import PostCard from "@/components/PostCard";

export const metadata: Metadata = {
  title: "블로그",
  description: "모든 블로그 포스트",
};

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold text-gray-900 dark:text-white">전체 포스트</h1>

      {posts.length > 0 ? (
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      ) : (
        <p className="text-gray-500 dark:text-gray-400">아직 포스트가 없습니다.</p>
      )}
    </div>
  );
}
