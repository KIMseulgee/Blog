"use client";

import { useState, useEffect, useRef } from "react";

interface TagManagerModalProps {
  onTagsUpdated?: (tags: string[]) => void;
}

export default function TagManagerModal({ onTagsUpdated }: TagManagerModalProps = {}) {
  const [open, setOpen] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [postCountMap, setPostCountMap] = useState<Record<string, number>>({});
  const [input, setInput] = useState("");
  const [editingTag, setEditingTag] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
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
  }, [open]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 80);
  }, [open]);

  // ESC로 닫기
  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") setOpen(false); }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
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
    onTagsUpdated?.(data.tags);
    setInput("");
  }

  async function deleteTag(tag: string) {
    if (!confirm(`"${tag}" 태그를 삭제할까요?`)) return;
    const res = await fetch("/api/admin/tags", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tag }),
    });
    const data = await res.json();
    if (res.ok) { setTags(data.tags); onTagsUpdated?.(data.tags); }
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
    if (res.ok) { setTags(data.tags); onTagsUpdated?.(data.tags); setEditingTag(null); }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-[10px] text-gray-400 transition hover:text-gray-600 dark:hover:text-gray-300"
      >
        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        태그 관리
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* 배경 */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          {/* 모달 */}
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900">
            {/* 헤더 */}
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 dark:border-gray-800">
              <div>
                <h2 className="text-base font-semibold text-gray-900 dark:text-white">태그 관리</h2>
                <p className="mt-0.5 text-xs text-gray-400">{tags.length}개 태그</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* 태그 추가 입력 */}
            <div className="px-6 py-4">
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addTag()}
                  placeholder="새 태그 이름..."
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
              {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
            </div>

            {/* 태그 목록 */}
            <div className="max-h-72 overflow-y-auto border-t border-gray-100 dark:border-gray-800">
              {loading ? (
                <p className="py-10 text-center text-sm text-gray-400">불러오는 중...</p>
              ) : tags.length === 0 ? (
                <p className="py-10 text-center text-sm text-gray-400">태그가 없습니다.</p>
              ) : (
                <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                  {tags.map((tag) => (
                    <li key={tag} className="flex items-center gap-3 px-6 py-3">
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
                          <span className="flex-1 text-sm text-gray-800 dark:text-gray-200">{tag}</span>
                          <span className="text-xs text-gray-400">
                            {postCountMap[tag] ? `${postCountMap[tag]}개` : "미사용"}
                          </span>
                          <button
                            onClick={() => { setEditingTag(tag); setEditValue(tag); }}
                            className="rounded p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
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

            {/* 푸터 */}
            <div className="border-t border-gray-100 px-6 py-3 dark:border-gray-800">
              <p className="text-xs text-gray-400">Enter로 추가 · 이름 클릭 후 Enter로 저장 · ESC로 닫기</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
