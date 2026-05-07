"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { getAllPosts } from "@/lib/posts";

// 태그별 포스트 수는 클라이언트에서 API로 가져옴
export default function TagManagerPage() {
  const [tags, setTags] = useState<string[]>([]);
  const [postCountMap, setPostCountMap] = useState<Record<string, number>>({});
  const [input, setInput] = useState("");
  const [editingTag, setEditingTag] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/tags").then((r) => r.json()),
      fetch("/api/posts").then((r) => r.json()),
    ]).then(([tagData, postData]) => {
      setTags(tagData.tags ?? []);
      const map: Record<string, number> = {};
      (postData.posts ?? []).forEach((post: { tags: string[] }) => {
        post.tags.forEach((t: string) => { map[t] = (map[t] ?? 0) + 1; });
      });
      setPostCountMap(map);
      setLoading(false);
    });
  }, []);

  async function addTag() {
    const trimmed = input.trim();
    if (!trimmed) return;
    setError("");
    const res = await fetch("/api/admin/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tag: trimmed }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error); return; }
    setTags(data.tags);
    setInput("");
  }

  async function deleteTag(tag: string) {
    if (!confirm(`"${tag}" 태그를 삭제하시겠습니까?`)) return;
    const res = await fetch("/api/admin/tags", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tag }),
    });
    const data = await res.json();
    if (res.ok) setTags(data.tags);
  }

  async function renameTag(from: string) {
    const trimmed = editValue.trim();
    if (!trimmed || trimmed === from) { setEditingTag(null); return; }
    const res = await fetch("/api/admin/tags", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: trimmed }),
    });
    const data = await res.json();
    if (res.ok) { setTags(data.tags); setEditingTag(null); }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="flex items-center gap-1.5 text-sm text-gray-500 transition hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              대시보드
            </Link>
            <span className="text-gray-300 dark:text-gray-700">/</span>
            <h1 className="text-sm font-semibold text-gray-900 dark:text-white">태그 관리</h1>
          </div>
          <span className="text-xs text-gray-400">{tags.length} / 최대 권장 20개</span>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-6 py-8">
        {/* 태그 추가 */}
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">새 태그 추가</h2>
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTag()}
              placeholder="태그 이름 입력..."
              className="flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 outline-none transition focus:border-gray-400 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
            <button
              onClick={addTag}
              disabled={!input.trim()}
              className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-700 disabled:opacity-40 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-100"
            >
              추가
            </button>
          </div>
          {error && <p className="mt-2 text-xs text-red-500">{error}</p>}
        </div>

        {/* 태그 목록 */}
        <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3 dark:border-gray-800">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">태그 목록</h2>
            <span className="text-xs text-gray-400">{tags.length}개</span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-gray-400">불러오는 중...</div>
          ) : tags.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-400">태그가 없습니다.</div>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
              {tags.map((tag) => (
                <li key={tag} className="flex items-center gap-3 px-5 py-3">
                  {editingTag === tag ? (
                    <input
                      autoFocus
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") renameTag(tag);
                        if (e.key === "Escape") setEditingTag(null);
                      }}
                      onBlur={() => renameTag(tag)}
                      className="flex-1 rounded-lg border border-gray-300 bg-gray-50 px-3 py-1.5 text-sm outline-none focus:border-gray-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                    />
                  ) : (
                    <>
                      <span className="flex-1 text-sm font-medium text-gray-800 dark:text-gray-200">{tag}</span>
                      <span className="text-xs text-gray-400">
                        {postCountMap[tag] ? `${postCountMap[tag]}개 포스트` : "미사용"}
                      </span>
                      <button
                        onClick={() => { setEditingTag(tag); setEditValue(tag); }}
                        className="rounded p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
                        title="이름 변경"
                      >
                        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => deleteTag(tag)}
                        className="rounded p-1 text-gray-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20"
                        title="삭제"
                      >
                        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
