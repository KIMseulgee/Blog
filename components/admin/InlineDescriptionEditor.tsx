"use client";

import { useState, useRef, useEffect } from "react";

interface Props {
  slug: string;
  initialDescription: string;
}

export default function InlineDescriptionEditor({ slug, initialDescription }: Props) {
  const [description, setDescription] = useState(initialDescription);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(initialDescription);
  const [saving, setSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [editing]);

  function startEdit(e: React.MouseEvent) {
    e.preventDefault();
    setDraft(description);
    setEditing(true);
  }

  async function save() {
    const trimmed = draft.trim();
    if (trimmed === description) { setEditing(false); return; }
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/posts/${encodeURIComponent(slug)}/meta`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: trimmed }),
      });
      if (res.ok) setDescription(trimmed);
    } finally {
      setSaving(false);
      setEditing(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); save(); }
    if (e.key === "Escape") { setEditing(false); }
  }

  if (editing) {
    return (
      <div className="mt-1" onClick={(e) => e.preventDefault()}>
        <textarea
          ref={textareaRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={save}
          onKeyDown={handleKeyDown}
          rows={2}
          placeholder="설명글 입력..."
          className="w-full resize-none rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs text-gray-700 outline-none focus:border-gray-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
        />
        <p className="mt-0.5 text-[10px] text-gray-400">Enter로 저장 · Esc로 취소</p>
      </div>
    );
  }

  return (
    <div
      className="mt-1 cursor-text"
      onClick={startEdit}
      title="클릭해서 설명글 편집"
    >
      {description ? (
        <p className="line-clamp-2 text-xs text-gray-500 transition hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300">
          {saving ? "저장 중..." : description}
        </p>
      ) : (
        <p className="text-xs text-gray-300 transition hover:text-gray-400 dark:text-gray-700 dark:hover:text-gray-600">
          + 설명글 추가
        </p>
      )}
    </div>
  );
}
