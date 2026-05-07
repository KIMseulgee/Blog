"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { PostMeta } from "@/lib/posts";
import InlineTagEditor from "./InlineTagEditor";
import InlineDescriptionEditor from "./InlineDescriptionEditor";

interface Props {
  initialPosts: PostMeta[];
}

export default function DraggablePostList({ initialPosts }: Props) {
  const [posts, setPosts] = useState(initialPosts);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const dragIndex = useRef<number | null>(null);
  const dragOverIndex = useRef<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  function onDragStart(index: number) {
    dragIndex.current = index;
  }

  function onDragOver(e: React.DragEvent, index: number) {
    e.preventDefault();
    dragOverIndex.current = index;
    setDragOverIdx(index);
  }

  function onDragEnd() {
    const from = dragIndex.current;
    const to = dragOverIndex.current;
    if (from === null || to === null || from === to) {
      setDragOverIdx(null);
      return;
    }
    const next = [...posts];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setPosts(next);
    setDragOverIdx(null);
    dragIndex.current = null;
    dragOverIndex.current = null;
    saveOrder(next.map((p) => p.slug));
  }

  async function saveOrder(order: string[]) {
    setSaving(true);
    setSaved(false);
    await fetch("/api/admin/posts/order", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3 dark:border-gray-800">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-white">포스트 목록</h2>
        <div className="flex items-center gap-3">
          {saving && <span className="text-xs text-gray-400">저장 중...</span>}
          {saved && <span className="text-xs text-green-500">순서 저장됨</span>}
          <span className="text-xs text-gray-400">{posts.length}개</span>
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="py-16 text-center text-sm text-gray-400">
          포스트가 없습니다.{" "}
          <Link href="/admin/posts/new" className="text-gray-900 underline dark:text-white">
            첫 포스트를 작성해보세요.
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-gray-100 dark:divide-gray-800">
          {posts.map((post, index) => (
            <li
              key={post.slug}
              draggable
              onDragStart={() => onDragStart(index)}
              onDragOver={(e) => onDragOver(e, index)}
              onDragEnd={onDragEnd}
              className={`flex items-center gap-3 px-5 py-4 transition-colors
                ${dragOverIdx === index ? "bg-blue-50 dark:bg-blue-900/20" : "hover:bg-gray-50 dark:hover:bg-gray-800/50"}`}
            >
              {/* 드래그 핸들 */}
              <div
                className="shrink-0 cursor-grab text-gray-300 transition hover:text-gray-500 dark:text-gray-700 dark:hover:text-gray-500 active:cursor-grabbing"
                title="드래그하여 순서 변경"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm8 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm8 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 22a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm8 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>
                </svg>
              </div>

              {/* 순서 번호 */}
              <span className="w-5 shrink-0 text-center text-xs text-gray-300 dark:text-gray-700">
                {index + 1}
              </span>

              {/* 포스트 정보 */}
              <div className="min-w-0 flex-1">
                <Link
                  href={`/admin/posts/${encodeURIComponent(post.slug)}/edit`}
                  className="truncate text-sm font-medium text-gray-900 transition hover:text-gray-600 dark:text-white dark:hover:text-gray-300"
                >
                  {post.title}
                </Link>
                <div className="mt-0.5 flex items-center gap-2">
                  <span className="shrink-0 text-xs text-gray-400">{post.date}</span>
                </div>
                <InlineDescriptionEditor slug={post.slug} initialDescription={post.description} />
                <InlineTagEditor slug={post.slug} initialTags={post.tags} />
              </div>

              {/* 삭제 버튼 */}
              <button
                onClick={async () => {
                  if (!confirm(`"${post.title}" 포스트를 삭제할까요?`)) return;
                  const res = await fetch(`/api/admin/posts/${encodeURIComponent(post.slug)}`, { method: "DELETE" });
                  if (res.ok) setPosts((prev) => prev.filter((p) => p.slug !== post.slug));
                }}
                className="ml-1 shrink-0 rounded p-1 text-gray-300 transition hover:bg-red-50 hover:text-red-500 dark:text-gray-700 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                title="삭제"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>

              {/* 편집 링크 */}
              <Link
                href={`/admin/posts/${encodeURIComponent(post.slug)}/edit`}
                className="shrink-0 text-gray-300 transition hover:text-gray-500 dark:text-gray-700 dark:hover:text-gray-400"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
