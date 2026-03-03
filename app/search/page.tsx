import type { Metadata } from "next";
import { getAllPosts } from "@/lib/posts";
import SearchBox from "@/components/SearchBox";

export const metadata: Metadata = {
  title: "검색",
  description: "블로그 포스트를 검색합니다",
};

export default function SearchPage() {
  const posts = getAllPosts();

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold text-gray-900 dark:text-white">검색</h1>
      <SearchBox posts={posts} />
    </div>
  );
}
