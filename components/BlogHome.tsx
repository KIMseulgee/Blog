"use client";

import { useState, useMemo } from "react";
import Fuse from "fuse.js";
import type { PostMeta } from "@/lib/posts";
import PostCard from "./PostCard";

interface BlogHomeProps {
  posts: PostMeta[];
  allTags: string[];
}

export default function BlogHome({ posts, allTags }: BlogHomeProps) {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState("all");
  const [visibleCount, setVisibleCount] = useState(9);

  const fuse = useMemo(
    () =>
      new Fuse(posts, {
        keys: ["title", "description", "tags"],
        threshold: 0.4,
      }),
    [posts]
  );

  const filteredPosts = useMemo(() => {
    let result = posts;

    if (query.trim()) {
      result = fuse.search(query).map((r) => r.item);
    }

    if (activeTag !== "all") {
      result = result.filter((post) =>
        post.tags.some((t) => t.toLowerCase() === activeTag.toLowerCase())
      );
    }

    return result;
  }, [posts, query, activeTag, fuse]);

  return (
    <>
      {/* Hero */}
      <section className="pt-16 pb-20 text-center">
        <h1
          className="text-[40px] font-semibold text-gray-900 dark:text-white"
          style={{ lineHeight: "60px", letterSpacing: "-0.5px" }}
        >
          The latest writings from our team
        </h1>
        <p
          className="mt-3 text-[16px] text-gray-500 dark:text-gray-400"
          style={{ lineHeight: "30px" }}
        >
          개발, 기술, 그리고 다양한 인사이트를 담은 글을 공유합니다.
        </p>

        {/* Search bar */}
        <div className="mt-8 flex justify-center">
          <div className="relative w-full max-w-[320px]">
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
              viewBox="0 0 24 24"
              fill="none"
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
              placeholder="검색"
              className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-11 pr-5 text-[16px] text-gray-900 placeholder-gray-400 focus:border-gray-400 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder-gray-500"
            />
          </div>
        </div>
      </section>

      {/* Category tabs */}
      <div className="border-b border-gray-200 dark:border-gray-800">
        <div className="flex gap-6 overflow-x-auto">
          <button
            onClick={() => { setActiveTag("all"); setVisibleCount(9); }}
            className={`whitespace-nowrap pb-3 text-[14px] font-semibold transition-colors border-b-2 -mb-px ${
              activeTag === "all"
                ? "border-gray-900 text-gray-900 dark:border-white dark:text-white"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
            }`}
          >
            전체
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => { setActiveTag(activeTag === tag ? "all" : tag); setVisibleCount(9); }}
              className={`whitespace-nowrap pb-3 text-[14px] font-semibold transition-colors border-b-2 -mb-px ${
                activeTag === tag
                  ? "border-gray-900 text-gray-900 dark:border-white dark:text-white"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Post grid */}
      <div className="mt-12 pb-20">
        {filteredPosts.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {filteredPosts.slice(0, visibleCount).map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </div>

            {visibleCount < filteredPosts.length && (
              <div className="mt-16 flex justify-center">
                <button
                  onClick={() => setVisibleCount((prev) => prev + 9)}
                  className="rounded-lg border border-gray-300 px-6 py-3 text-[16px] font-semibold text-gray-700 transition-colors hover:border-gray-400 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:border-gray-500 dark:hover:bg-gray-800"
                >
                  더 많은 아티클 보기
                </button>
              </div>
            )}
          </>
        ) : (
          <p className="py-16 text-center text-gray-500">포스트를 찾을 수 없습니다.</p>
        )}
      </div>
    </>
  );
}
