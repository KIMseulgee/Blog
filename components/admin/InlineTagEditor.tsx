"use client";

import { useState, useRef, useEffect } from "react";
import TagManagerModal from "./TagManagerModal";

interface InlineTagEditorProps {
  slug: string;
  initialTags: string[];
}

export default function InlineTagEditor({ slug, initialTags }: InlineTagEditorProps) {
  const [tags, setTags] = useState(initialTags);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [pool, setPool] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 태그 풀 로드
  useEffect(() => {
    if (open && pool.length === 0) {
      fetch("/api/admin/tags").then((r) => r.json()).then((d) => setPool(d.tags ?? []));
    }
  }, [open, pool.length]);

  // 외부 클릭 닫기
  useEffect(() => {
    if (!open) return;
    function onClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
        setInput("");
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  async function saveTags(nextTags: string[]) {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/posts/${encodeURIComponent(slug)}/meta`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tags: nextTags }),
      });
      if (res.ok) setTags(nextTags);
    } finally {
      setSaving(false);
    }
  }

  function toggleTag(tag: string) {
    if (tags.includes(tag)) {
      saveTags(tags.filter((t) => t !== tag));
    } else if (tags.length < 8) {
      saveTags([...tags, tag]);
    }
  }

  function addCustomTag() {
    const trimmed = input.trim();
    if (!trimmed || tags.includes(trimmed) || tags.length >= 8) { setInput(""); return; }
    saveTags([...tags, trimmed]);
    setInput("");
  }

  function removeTag(tag: string) {
    saveTags(tags.filter((t) => t !== tag));
  }

  // 입력값으로 필터링, 풀에 없는 것도 추가 가능
  const filtered = pool.filter(
    (t) => t.toLowerCase().includes(input.toLowerCase())
  );

  return (
    <div className="mt-1.5" onClick={(e) => e.preventDefault()}>
      {/* 현재 태그 표시 */}
      <div className="flex flex-wrap items-center gap-1.5">
        {tags.map((tag) => (
          <span key={tag} className="group flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500 dark:bg-gray-800 dark:text-gray-400">
            {tag}
            <button type="button" onClick={() => removeTag(tag)} className="hidden rounded-full text-gray-400 transition hover:text-red-500 group-hover:flex">
              <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </span>
        ))}

        {tags.length < 8 ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            disabled={saving}
            className="flex items-center gap-0.5 rounded-full border border-dashed border-gray-300 px-2 py-0.5 text-xs text-gray-400 transition hover:border-gray-500 hover:text-gray-600 dark:border-gray-700 dark:hover:border-gray-500 dark:hover:text-gray-300"
          >
            <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            {saving ? "저장 중..." : "태그 추가"}
          </button>
        ) : (
          <span className="text-xs text-gray-300 dark:text-gray-700">최대 8개</span>
        )}
      </div>

      {/* 태그 선택 드롭다운 */}
      {open && (
        <div ref={dropdownRef} className="relative z-30 mt-1.5">
          <div className="w-64 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-900">
            {/* 검색 / 직접 입력 */}
            <div className="flex items-center gap-2 border-b border-gray-100 px-3 py-2 dark:border-gray-800">
              <svg className="h-3.5 w-3.5 shrink-0 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addCustomTag();
                  if (e.key === "Escape") { setOpen(false); setInput(""); }
                }}
                placeholder="태그 검색 또는 직접 입력..."
                className="flex-1 bg-transparent text-xs text-gray-700 outline-none placeholder:text-gray-400 dark:text-gray-300"
              />
            </div>

            <div className="max-h-52 overflow-y-auto">
              {/* 풀에서 선택 */}
              {filtered.length > 0 && (
                <div className="p-2">
                  <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400">태그 목록</p>
                  {filtered.map((tag) => {
                    const selected = tags.includes(tag);
                    const disabled = !selected && tags.length >= 8;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        disabled={disabled}
                        className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs transition
                          ${selected ? "bg-gray-900 text-white dark:bg-white dark:text-gray-900"
                            : disabled ? "cursor-not-allowed text-gray-300 dark:text-gray-700"
                            : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"}`}
                      >
                        {tag}
                        {selected && (
                          <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* 새 태그 직접 추가 */}
              {input.trim() && !pool.includes(input.trim()) && (
                <div className="border-t border-gray-100 p-2 dark:border-gray-800">
                  <button
                    type="button"
                    onClick={addCustomTag}
                    disabled={tags.length >= 8}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-gray-500 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-400 dark:hover:bg-gray-800"
                  >
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span><strong>"{input.trim()}"</strong> 추가</span>
                  </button>
                </div>
              )}

              {filtered.length === 0 && !input.trim() && (
                <p className="px-4 py-6 text-center text-xs text-gray-400">
                  태그가 없습니다.{" "}
                  <a href="/admin/tags" className="underline" target="_blank">태그 관리</a>에서 추가하세요.
                </p>
              )}
            </div>

            <div className="border-t border-gray-100 px-3 py-2 dark:border-gray-800">
              <TagManagerModal onTagsUpdated={setPool} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
