import { getAllPosts } from "@/lib/posts";
import Link from "next/link";
import AdminLogoutButton from "./LogoutButton";
import DraggablePostList from "@/components/admin/DraggablePostList";

export const dynamic = "force-dynamic";

export default function AdminDashboard() {
  const posts = getAllPosts();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* 헤더 */}
      <div className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-900 dark:bg-white">
              <svg className="h-4 w-4 text-white dark:text-gray-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-bold text-gray-900 dark:text-white">관리자 패널</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">블로그 포스트 관리</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-1.5 text-sm text-gray-500 transition hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
            >
              블로그 보기
            </Link>
            <AdminLogoutButton />
            <div className="w-px h-4 bg-gray-200 dark:bg-gray-700" />
            <Link
              href="/admin/posts/new"
              className="flex items-center gap-1.5 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-100"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              새 포스트
            </Link>
          </div>
        </div>
      </div>

      {/* 통계 */}
      <div className="mx-auto max-w-5xl px-6 py-6">
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
            <p className="text-xs text-gray-500 dark:text-gray-400">전체 포스트</p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{posts.length}</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
            <p className="text-xs text-gray-500 dark:text-gray-400">최근 작성</p>
            <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
              {posts[0]?.date || "-"}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
            <p className="text-xs text-gray-500 dark:text-gray-400">태그 수</p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
              {[...new Set(posts.flatMap((p) => p.tags))].length}
            </p>
          </div>
        </div>

        {/* 포스트 목록 */}
        <DraggablePostList initialPosts={posts} />
      </div>
    </div>
  );
}
