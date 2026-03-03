"use client";

import { useState, useEffect, useCallback } from "react";
import Fuse from "fuse.js";
import type { PostMeta } from "@/lib/posts";
import PostCard from "./PostCard";

interface SearchBoxProps {
  posts: PostMeta[];
}

export default function SearchBox({ posts }: SearchBoxProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PostMeta[]>([]);

  const fuse = useCallback(
    () =>
      new Fuse(posts, {
        keys: ["title", "description", "tags"],
        threshold: 0.4,
        includeScore: true,
      }),
    [posts]
  );

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const fuseInstance = fuse();
    const searchResults = fuseInstance.search(query).map((r) => r.item);
    setResults(searchResults);
  }, [query, fuse]);

  return (
    <div>
      <div className="relative">
        <svg
          className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="제목, 설명, 태그로 검색..."
          className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-gray-900 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500"
        />
      </div>

      {query.trim() && (
        <div className="mt-6">
          {results.length > 0 ? (
            <>
              <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
                &ldquo;{query}&rdquo; 검색 결과 {results.length}건
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {results.map((post) => (
                  <PostCard key={post.slug} post={post} />
                ))}
              </div>
            </>
          ) : (
            <p className="text-center text-gray-500 dark:text-gray-400">
              &ldquo;{query}&rdquo;에 대한 검색 결과가 없습니다.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
