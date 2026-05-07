"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface PostEditorProps {
  mode: "create" | "edit";
  initialData?: {
    slug: string;
    title: string;
    date: string;
    description: string;
    tags: string[];
    content: string;
    thumbnail?: string;
  };
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9가-힣\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

function insertAt(value: string, start: number, end: number, before: string, after = "", placeholder = "텍스트") {
  const selected = value.substring(start, end) || placeholder;
  const newValue = value.substring(0, start) + before + selected + after + value.substring(end);
  const newCursor = start + before.length + selected.length + after.length;
  return { newValue, newCursor };
}

function insertLinePrefix(value: string, start: number, end: number, prefix: string) {
  const lineStart = value.lastIndexOf("\n", start - 1) + 1;
  const lineEnd = value.indexOf("\n", end);
  const actualEnd = lineEnd === -1 ? value.length : lineEnd;
  const line = value.substring(lineStart, actualEnd);
  const hasPrefix = line.startsWith(prefix);
  const newLine = hasPrefix ? line.slice(prefix.length) : prefix + line;
  const newValue = value.substring(0, lineStart) + newLine + value.substring(actualEnd);
  return { newValue, newCursor: lineStart + newLine.length };
}

export default function PostEditor({ mode, initialData }: PostEditorProps) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [date, setDate] = useState(initialData?.date ?? new Date().toISOString().split("T")[0]);
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [tags, setTags] = useState(initialData?.tags?.join(", ") ?? "");
  const [content, setContent] = useState(initialData?.content ?? "");
  const [thumbnail, setThumbnail] = useState(initialData?.thumbnail ?? "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(mode === "edit");

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [blockMenuOpen, setBlockMenuOpen] = useState(false);

  useEffect(() => {
    if (!slugManuallyEdited && mode === "create") {
      setSlug(slugify(title));
    }
  }, [title, slugManuallyEdited, mode]);

  const uploadImage = useCallback(async (file: File): Promise<string | null> => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "이미지 업로드 실패"); return null; }
      return data.url as string;
    } finally {
      setUploading(false);
    }
  }, []);

  const insertImageToEditor = useCallback(async (file: File) => {
    const url = await uploadImage(file);
    if (!url || !textareaRef.current) return;
    const ta = textareaRef.current;
    const { newValue, newCursor } = insertAt(content, ta.selectionStart, ta.selectionEnd, "\n![", `](${url})\n`, "이미지 설명");
    setContent(newValue);
    setTimeout(() => { ta.focus(); ta.setSelectionRange(newCursor, newCursor); }, 0);
  }, [content, uploadImage]);

  function applyFormat(type: string) {
    const ta = textareaRef.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    let result: { newValue: string; newCursor: number };
    switch (type) {
      case "h1": result = insertLinePrefix(value, s, e, "# "); break;
      case "h2": result = insertLinePrefix(value, s, e, "## "); break;
      case "h3": result = insertLinePrefix(value, s, e, "### "); break;
      case "bold": result = insertAt(value, s, e, "**", "**", "굵은 텍스트"); break;
      case "italic": result = insertAt(value, s, e, "*", "*", "기울임 텍스트"); break;
      case "underline": result = insertAt(value, s, e, "<u>", "</u>", "밑줄 텍스트"); break;
      case "strike": result = insertAt(value, s, e, "~~", "~~", "취소선 텍스트"); break;
      case "code": result = insertAt(value, s, e, "`", "`", "코드"); break;
      case "codeblock": result = insertAt(value, s, e, "\n```js\n", "\n```\n", "// 코드를 입력하세요"); break;
      case "quote": result = insertLinePrefix(value, s, e, "> "); break;
      case "ul": result = insertLinePrefix(value, s, e, "- "); break;
      case "ol": result = insertLinePrefix(value, s, e, "1. "); break;
      case "hr": result = insertAt(value, s, e, "\n\n---\n\n", "", ""); break;
      case "link": result = insertAt(value, s, e, "[", "](https://)", "링크 텍스트"); break;
      case "table": result = insertAt(value, s, e, "\n| 제목1 | 제목2 | 제목3 |\n|------|------|------|\n| ", " | 내용2 | 내용3 |\n", "내용1"); break;
      case "image": fileInputRef.current?.click(); return;
      default: return;
    }
    setContent(result.newValue);
    setTimeout(() => { ta.focus(); ta.setSelectionRange(result.newCursor, result.newCursor); }, 0);
  }

  async function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file?.type.startsWith("image/")) await insertImageToEditor(file);
  }

  async function handlePaste(e: React.ClipboardEvent) {
    const file = Array.from(e.clipboardData.files).find((f) => f.type.startsWith("image/"));
    if (file) { e.preventDefault(); await insertImageToEditor(file); }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) await insertImageToEditor(file);
    e.target.value = "";
  }

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImage(file);
    if (url) setThumbnail(url);
    e.target.value = "";
  }

  async function handleSubmit() {
    setSaving(true);
    setError("");
    const payload = { title, slug, date, description, tags, content, thumbnail, newSlug: slug };
    const res = mode === "create"
      ? await fetch("/api/admin/posts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      : await fetch(`/api/admin/posts/${initialData!.slug}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) { setError(data.error || "저장 실패"); setSaving(false); return; }
    router.push("/admin");
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm(`"${title}" 포스트를 삭제하시겠습니까?`)) return;
    const res = await fetch(`/api/admin/posts/${initialData!.slug}`, { method: "DELETE" });
    if (res.ok) { router.push("/admin"); router.refresh(); }
    else { const data = await res.json(); setError(data.error || "삭제 실패"); }
  }

  const blockItems = [
    { type: "h1", label: "제목 1", icon: "H1" },
    { type: "h2", label: "제목 2", icon: "H2" },
    { type: "h3", label: "제목 3", icon: "H3" },
    { type: "quote", label: "인용구", icon: "❝" },
    { type: "ul", label: "목록", icon: "•" },
    { type: "ol", label: "번호 목록", icon: "1." },
    { type: "codeblock", label: "소스코드", icon: "</>" },
    { type: "table", label: "표", icon: "⊞" },
    { type: "hr", label: "구분선", icon: "—" },
    { type: "image", label: "이미지", icon: "🖼" },
    { type: "link", label: "링크", icon: "🔗" },
  ];

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#f4f4f4] dark:bg-gray-950">
      {/* 숨겨진 파일 인풋 */}
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
      <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />

      {/* ── 헤더 ── */}
      <div className="flex shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4 py-2.5 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => router.push("/admin")} className="flex items-center gap-1 rounded-md px-2 py-1.5 text-sm text-gray-500 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            나가기
          </button>
          <span className="text-sm text-gray-300 dark:text-gray-700">|</span>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{mode === "create" ? "새 포스트" : "포스트 편집"}</span>
        </div>

        <div className="flex items-center gap-1.5">
          {uploading && <span className="text-xs text-blue-500">업로드 중...</span>}
          {error && <span className="max-w-48 truncate text-xs text-red-500">{error}</span>}
          {mode === "edit" && (
            <>
              <a href={`/blog/${initialData!.slug}`} target="_blank" rel="noopener noreferrer" className="rounded-md px-3 py-1.5 text-sm text-gray-600 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800">미리보기</a>
              <button type="button" onClick={handleDelete} className="rounded-md px-3 py-1.5 text-sm text-red-500 transition hover:bg-red-50 dark:hover:bg-red-900/20">삭제</button>
            </>
          )}
          <button type="button" onClick={() => setSettingsOpen(!settingsOpen)} className={`rounded-md p-1.5 transition hover:bg-gray-100 dark:hover:bg-gray-800 ${settingsOpen ? "bg-gray-100 dark:bg-gray-800" : ""}`} title="설정">
            <svg className="h-4 w-4 text-gray-600 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          </button>
          <button type="button" onClick={handleSubmit} disabled={saving || !title || !slug || !content} className="rounded-md bg-green-500 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-green-600 disabled:opacity-50">
            {saving ? "저장 중..." : mode === "create" ? "출간하기" : "저장하기"}
          </button>
        </div>
      </div>

      {/* ── 삽입 툴바 ── */}
      <div className="shrink-0 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center gap-1 overflow-x-auto px-4 py-2 scrollbar-hide">
          {[
            { type: "image", label: "사진", icon: <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="18" height="18" rx="2" strokeWidth={1.5}/><circle cx="8.5" cy="8.5" r="1.5" strokeWidth={1.5}/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 15l-5-5L5 21"/></svg> },
            { type: "codeblock", label: "소스코드", icon: <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16M8 8L4 12l4 4M16 8l4 4-4 4"/></svg> },
            { type: "table", label: "표", icon: <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="18" height="18" rx="1" strokeWidth={1.5}/><path strokeLinecap="round" strokeWidth={1.5} d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg> },
            { type: "quote", label: "인용구", icon: <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z"/></svg> },
            { type: "hr", label: "구분선", icon: <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13H5v-2h14v2z"/></svg> },
            { type: "link", label: "링크", icon: <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/></svg> },
          ].map(({ type, label, icon }) => (
            <button key={type} type="button" onClick={() => applyFormat(type)} className="flex shrink-0 flex-col items-center gap-1 rounded-lg px-3 py-1.5 text-gray-600 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800">
              {icon}
              <span className="text-[10px]">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── 서식 툴바 ── */}
      <div className="shrink-0 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center gap-0.5 px-4 py-1.5">
          {/* 단락 스타일 */}
          <select className="mr-1 rounded border-0 bg-transparent py-1 text-xs text-gray-600 outline-none dark:text-gray-400" onChange={(e) => { if (e.target.value) { applyFormat(e.target.value); e.target.value = ""; } }}>
            <option value="">본문</option>
            <option value="h1">제목 1</option>
            <option value="h2">제목 2</option>
            <option value="h3">제목 3</option>
          </select>

          <div className="mx-1 h-4 w-px bg-gray-200 dark:bg-gray-700" />

          {[
            { type: "bold", title: "굵게", content: <strong className="text-xs">B</strong> },
            { type: "italic", title: "기울임", content: <em className="text-xs">I</em> },
            { type: "underline", title: "밑줄", content: <span className="text-xs underline">U</span> },
            { type: "strike", title: "취소선", content: <span className="text-xs line-through">S</span> },
          ].map(({ type, title, content }) => (
            <button key={type} type="button" title={title} onClick={() => applyFormat(type)} className="flex h-7 w-7 items-center justify-center rounded text-gray-600 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800">
              {content}
            </button>
          ))}

          <div className="mx-1 h-4 w-px bg-gray-200 dark:bg-gray-700" />

          {[
            { type: "ul", title: "순서 없는 목록", icon: <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zm0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5zm0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5zM7 19h14v-2H7v2zm0-6h14v-2H7v2zm0-8v2h14V5H7z"/></svg> },
            { type: "ol", title: "순서 있는 목록", icon: <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M2 17h2v.5H3v1h1v.5H2v1h3v-4H2v1zm1-9h1V4H2v1h1v3zm-1 3h1.8L2 13.1v.9h3v-1H3.2L5 10.9V10H2v1zm5-6v2h14V5H7zm0 14h14v-2H7v2zm0-6h14v-2H7v2z"/></svg> },
            { type: "code", title: "인라인 코드", icon: <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0l4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z"/></svg> },
          ].map(({ type, title, icon }) => (
            <button key={type} type="button" title={title} onClick={() => applyFormat(type)} className="flex h-7 w-7 items-center justify-center rounded text-gray-600 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800">
              {icon}
            </button>
          ))}
        </div>
      </div>

      {/* ── 메인 영역 ── */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* 에디터 스크롤 영역 */}
        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl px-4 py-8">
            {/* 문서 카드 */}
            <div className="relative rounded-lg bg-white shadow-sm dark:bg-gray-900">
              {/* 커버 이미지 */}
              {thumbnail ? (
                <div className="relative">
                  <div className="aspect-[2.5/1] w-full overflow-hidden rounded-t-lg">
                    <Image src={thumbnail} alt="커버" fill className="object-cover" />
                  </div>
                  <button type="button" onClick={() => setThumbnail("")} className="absolute right-3 top-3 rounded-full bg-black/50 p-1.5 text-white backdrop-blur-sm transition hover:bg-black/70">
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
                  </button>
                  <button type="button" onClick={() => coverInputRef.current?.click()} className="absolute right-10 top-3 rounded-full bg-black/50 px-2.5 py-1.5 text-xs text-white backdrop-blur-sm transition hover:bg-black/70">
                    변경
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => coverInputRef.current?.click()} className="group flex w-full items-center gap-2 rounded-t-lg border-b border-dashed border-gray-200 px-8 py-3 text-left text-sm text-gray-400 transition hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/50">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                  커버 이미지 추가
                </button>
              )}

              {/* 제목 영역 */}
              <div className="px-8 pt-8">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="제목"
                  className="w-full border-0 bg-transparent text-[2rem] font-bold leading-tight text-gray-900 outline-none placeholder:text-gray-300 dark:text-white dark:placeholder:text-gray-700"
                />
                <div className="mt-4 border-b border-gray-200 dark:border-gray-800" />
              </div>

              {/* 본문 영역 */}
              <div className="relative flex px-2 pb-8 pt-2">
                {/* + 블록 추가 버튼 */}
                <div className="relative mt-3 mr-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setBlockMenuOpen(!blockMenuOpen)}
                    className="flex h-6 w-6 items-center justify-center rounded border border-gray-300 bg-white text-gray-400 transition hover:border-gray-500 hover:text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-500 dark:hover:text-gray-300"
                    title="블록 추가"
                  >
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4"/></svg>
                  </button>

                  {/* 블록 메뉴 */}
                  {blockMenuOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setBlockMenuOpen(false)} />
                      <div className="absolute left-8 top-0 z-20 w-44 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-900">
                        <div className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400">블록 추가</div>
                        {blockItems.map(({ type, label, icon }) => (
                          <button key={type} type="button" onClick={() => { applyFormat(type); setBlockMenuOpen(false); }}
                            className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-gray-700 transition hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800">
                            <span className="flex h-6 w-6 items-center justify-center rounded bg-gray-100 text-xs font-bold text-gray-600 dark:bg-gray-800 dark:text-gray-400">{icon}</span>
                            {label}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* 텍스트 영역 */}
                <div className={`relative flex-1 transition-all ${isDragging ? "rounded-lg outline-2 outline-dashed outline-blue-400" : ""}`}>
                  {isDragging && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-blue-50/80 dark:bg-blue-900/30">
                      <div className="text-center">
                        <svg className="mx-auto mb-2 h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg>
                        <p className="text-sm font-medium text-blue-600">이미지를 놓으세요</p>
                      </div>
                    </div>
                  )}
                  <textarea
                    ref={textareaRef}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onPaste={handlePaste}
                    placeholder={"글감과 함께 나의 이야기를 기록해보세요!\n\n이미지를 드래그하거나 Ctrl+V로 붙여넣기 할 수 있습니다."}
                    className="min-h-[500px] w-full resize-none bg-transparent px-2 py-1 font-mono text-sm leading-relaxed text-gray-800 outline-none placeholder:text-gray-300 dark:text-gray-200 dark:placeholder:text-gray-700"
                    style={{ height: `${Math.max(500, (content.split("\n").length + 5) * 21)}px` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── 설정 패널 (슬라이드인) ── */}
        <div className={`absolute right-0 top-0 h-full w-80 shrink-0 overflow-y-auto border-l border-gray-200 bg-white transition-transform duration-200 dark:border-gray-800 dark:bg-gray-900 ${settingsOpen ? "translate-x-0" : "translate-x-full"}`}>
          <div className="p-5">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900 dark:text-white">포스트 설정</h2>
              <button type="button" onClick={() => setSettingsOpen(false)} className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>

            <div className="space-y-5">
              {/* 슬러그 */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-500 dark:text-gray-400">슬러그 (URL)</label>
                <input type="text" value={slug} onChange={(e) => { setSlug(e.target.value); setSlugManuallyEdited(true); }} placeholder="my-post-slug"
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 font-mono text-sm text-gray-900 outline-none transition focus:border-gray-400 dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
                <p className="mt-1 text-xs text-gray-400">/blog/{slug || "..."}</p>
              </div>

              {/* 날짜 */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-500 dark:text-gray-400">날짜</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 outline-none transition focus:border-gray-400 dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
              </div>

              {/* 설명 */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-gray-500 dark:text-gray-400">설명</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="포스트 요약..." rows={3}
                  className="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 outline-none transition focus:border-gray-400 dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
              </div>

              {/* 태그 */}
              <div>
                <label className="mb-1.5 flex items-center justify-between text-xs font-medium text-gray-500 dark:text-gray-400">
                  <span>태그 (쉼표로 구분)</span>
                  <span className={tags.split(",").filter((t) => t.trim()).length >= 8 ? "text-red-400" : "text-gray-400"}>
                    {tags.split(",").filter((t) => t.trim()).length} / 8
                  </span>
                </label>
                <input type="text" value={tags} onChange={(e) => {
                  const arr = e.target.value.split(",").filter((t) => t.trim());
                  if (arr.length <= 8) setTags(e.target.value);
                }} placeholder="react, nextjs, typescript"
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 outline-none transition focus:border-gray-400 dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
                {tags && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {tags.split(",").map((t) => t.trim()).filter(Boolean).map((tag) => (
                      <span key={tag} className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-400">{tag}</span>
                    ))}
                  </div>
                )}
              </div>

              {/* 구분선 */}
              <div className="border-t border-gray-100 dark:border-gray-800" />

              {/* 커버 이미지 */}
              <div>
                <label className="mb-2 block text-xs font-medium text-gray-500 dark:text-gray-400">커버 이미지</label>
                {thumbnail ? (
                  <div className="space-y-2">
                    <div className="relative aspect-video overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                      <Image src={thumbnail} alt="커버" fill className="object-cover" />
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => coverInputRef.current?.click()} className="flex-1 rounded-lg border border-gray-200 py-1.5 text-xs text-gray-600 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800">변경</button>
                      <button type="button" onClick={() => setThumbnail("")} className="flex-1 rounded-lg border border-red-200 py-1.5 text-xs text-red-500 transition hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-900/20">제거</button>
                    </div>
                  </div>
                ) : (
                  <button type="button" onClick={() => coverInputRef.current?.click()} className="flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-200 py-5 text-gray-400 transition hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800/50">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                    <span className="text-xs">이미지 업로드</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
