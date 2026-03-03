import Link from "next/link";
import Image from "next/image";
import type { PostMeta } from "@/lib/posts";

const TAG_STYLES: Record<string, string> = {
  "Next.js":    "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  React:        "bg-cyan-50 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300",
  MDX:          "bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  Tutorial:     "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300",
  JavaScript:   "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  TypeScript:   "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  CSS:          "bg-pink-50 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
  Tailwind:     "bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300",
};

const DEFAULT_TAG_STYLE = "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";

const TAG_GRADIENTS: Record<string, string> = {
  "Next.js": "from-slate-700 to-slate-500",
  React: "from-cyan-400 to-blue-500",
  MDX: "from-purple-400 to-violet-500",
  Tutorial: "from-emerald-400 to-teal-500",
  JavaScript: "from-yellow-300 to-amber-400",
  TypeScript: "from-blue-400 to-blue-600",
  CSS: "from-pink-400 to-rose-500",
  Tailwind: "from-teal-400 to-cyan-500",
};

function getGradient(post: PostMeta) {
  const firstTag = post.tags[0];
  if (firstTag && TAG_GRADIENTS[firstTag]) return TAG_GRADIENTS[firstTag];
  const gradients = [
    "from-indigo-400 to-purple-500",
    "from-orange-300 to-red-400",
    "from-teal-300 to-cyan-500",
    "from-fuchsia-400 to-pink-500",
    "from-lime-300 to-green-500",
    "from-sky-300 to-blue-500",
  ];
  let hash = 0;
  for (const ch of post.slug) hash = (hash * 31 + ch.charCodeAt(0)) & 0xffff;
  return gradients[hash % gradients.length];
}

export default function PostCard({ post }: { post: PostMeta }) {
  const gradient = getGradient(post);
  const visibleTags = post.tags.slice(0, 3);

  return (
    <Link href={`/blog/${post.slug}`} className="group block">
      {/* Cover image */}
      <div className="relative h-[240px] w-full overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
        {post.thumbnail ? (
          <Image
            src={post.thumbnail}
            alt={post.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            className={`h-full w-full bg-gradient-to-br ${gradient} transition-transform duration-300 group-hover:scale-105`}
          />
        )}
      </div>

      {/* Content */}
      <div className="mt-4">
        {/* Tag badges */}
        {visibleTags.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {visibleTags.map((tag) => (
              <span
                key={tag}
                className={`inline-block rounded px-2 py-1 text-[12px] font-semibold ${TAG_STYLES[tag] ?? DEFAULT_TAG_STYLE}`}
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <h2 className="text-[24px] font-semibold leading-[32px] text-gray-900 dark:text-white transition-colors group-hover:text-gray-600 dark:group-hover:text-gray-300">
          {post.title}
        </h2>
        {post.description && (
          <p
            className="mt-2 line-clamp-2 text-[16px] text-gray-500 dark:text-gray-400"
            style={{ lineHeight: "24px" }}
          >
            {post.description}
          </p>
        )}
      </div>
    </Link>
  );
}
