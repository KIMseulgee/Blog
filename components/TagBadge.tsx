import Link from "next/link";

interface TagBadgeProps {
  tag: string;
  count?: number;
}

export default function TagBadge({ tag, count }: TagBadgeProps) {
  return (
    <Link
      href={`/tags/${encodeURIComponent(tag)}`}
      className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800 transition-colors hover:bg-blue-200 dark:bg-blue-900/40 dark:text-blue-300 dark:hover:bg-blue-800/60"
    >
      {tag}
      {count !== undefined && (
        <span className="rounded-full bg-blue-200 px-1.5 py-0.5 text-xs dark:bg-blue-800">
          {count}
        </span>
      )}
    </Link>
  );
}
