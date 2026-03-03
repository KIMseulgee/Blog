import type { Metadata } from "next";
import { getAllTags } from "@/lib/posts";
import TagBadge from "@/components/TagBadge";

export const metadata: Metadata = {
  title: "태그",
  description: "태그별로 포스트를 탐색합니다",
};

export default function TagsPage() {
  const tags = getAllTags();

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold text-gray-900 dark:text-white">태그</h1>

      {tags.length > 0 ? (
        <div className="flex flex-wrap gap-3">
          {tags.map(({ tag, count }) => (
            <TagBadge key={tag} tag={tag} count={count} />
          ))}
        </div>
      ) : (
        <p className="text-gray-500 dark:text-gray-400">아직 태그가 없습니다.</p>
      )}
    </div>
  );
}
