import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import { getAllPosts, getPostBySlug } from "@/lib/posts";
import { MDXRemote } from "next-mdx-remote/rsc";
import PostCard from "@/components/PostCard";
import remarkGfm from "remark-gfm";
import rehypePrettyCode from "rehype-pretty-code";

interface Props {
  params: Promise<{ slug: string }>;
}

const TAG_BADGE_STYLES: Record<string, { bg: string; border: string; text: string }> = {
  "Next.js":    { bg: "bg-blue-50",   border: "border-blue-200",   text: "text-blue-700" },
  React:        { bg: "bg-cyan-50",   border: "border-cyan-200",   text: "text-cyan-700" },
  MDX:          { bg: "bg-violet-50", border: "border-violet-200", text: "text-violet-700" },
  Tutorial:     { bg: "bg-green-50",  border: "border-green-200",  text: "text-green-700" },
  JavaScript:   { bg: "bg-amber-50",  border: "border-amber-200",  text: "text-amber-700" },
  TypeScript:   { bg: "bg-blue-50",   border: "border-blue-200",   text: "text-blue-700" },
  CSS:          { bg: "bg-pink-50",   border: "border-pink-200",   text: "text-pink-700" },
  Tailwind:     { bg: "bg-teal-50",   border: "border-teal-200",   text: "text-teal-700" },
};
const DEFAULT_BADGE = { bg: "bg-gray-50", border: "border-gray-200", text: "text-gray-600" };

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  const post = getPostBySlug(slug);
  if (!post) return {};
  return { title: post.title, description: post.description };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const allPosts = getAllPosts();
  const relatedPosts = allPosts.filter((p) => p.slug !== slug).slice(0, 3);

  const formattedDate = post.date
    ? new Date(post.date).toLocaleDateString("ko-KR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  return (
    <div className="-mx-8 -mt-8">

      {/* ── Hero header ── */}
      <section className="py-24 w-full">
        <div className="mx-auto max-w-[1280px] px-8">

          {/* Date + Title + Description + Badges */}
          <div className="mx-auto max-w-[768px] text-center">
            {formattedDate && (
              <p className="text-[16px] font-semibold leading-[24px] text-violet-700 dark:text-violet-400">
                {formattedDate}
              </p>
            )}
            <h1
              className="mt-3 text-[44px] font-semibold text-[#101828] dark:text-white"
              style={{ lineHeight: "60px", letterSpacing: "-0.96px" }}
            >
              {post.title}
            </h1>
            {post.description && (
              <p className="mt-6 text-[20px] font-normal leading-[30px] text-[#475467] dark:text-gray-400">
                {post.description}
              </p>
            )}
            {post.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                {post.tags.map((tag) => {
                  const s = TAG_BADGE_STYLES[tag] ?? DEFAULT_BADGE;
                  return (
                    <span
                      key={tag}
                      className={`inline-flex items-center rounded-[6px] border px-[10px] py-[2px] text-[14px] font-medium leading-[20px] ${s.bg} ${s.border} ${s.text}`}
                    >
                      {tag}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Hero image */}
          <div className="mt-16 h-[640px] w-full overflow-hidden rounded-2xl">
            {post.thumbnail ? (
              <Image
                src={post.thumbnail}
                alt={post.title}
                width={1280}
                height={640}
                className="h-full w-full object-cover"
                priority
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-violet-400 to-indigo-500" />
            )}
          </div>
        </div>
      </section>

      {/* ── Article body ── */}
      <section className="pb-24 w-full">
        <div className="mx-auto max-w-[1280px] px-8">
          <div className="mx-auto max-w-[720px]">
            <div className="article-body prose prose-lg max-w-none dark:prose-invert
              prose-headings:font-semibold prose-headings:text-[#101828] dark:prose-headings:text-white
              prose-h2:text-[30px] prose-h2:leading-[38px] prose-h2:mt-12 prose-h2:mb-5
              prose-h3:text-[24px] prose-h3:leading-[32px]
              prose-p:text-[18px] prose-p:leading-[28px] prose-p:text-[#475467] dark:prose-p:text-gray-400
              prose-li:text-[18px] prose-li:leading-[28px] prose-li:text-[#475467] dark:prose-li:text-gray-400
              prose-a:text-violet-700 dark:prose-a:text-violet-400
              prose-blockquote:border-l-2 prose-blockquote:border-gray-300 prose-blockquote:pl-5 prose-blockquote:not-italic
              prose-blockquote:text-[24px] prose-blockquote:leading-[36px] prose-blockquote:font-medium prose-blockquote:text-[#101828]
              prose-img:rounded-xl prose-code:text-sm prose-pre:p-0">
              <MDXRemote
                source={post.content}
                options={{
                  mdxOptions: {
                    remarkPlugins: [remarkGfm],
                    rehypePlugins: [
                      [
                        rehypePrettyCode,
                        {
                          theme: { dark: "github-dark", light: "github-light" },
                          keepBackground: false,
                        },
                      ],
                    ],
                  },
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── From the blog ── */}
      {relatedPosts.length > 0 && (
        <section className="border-t border-gray-200 dark:border-gray-800 py-24 w-full">
          <div className="mx-auto max-w-[1280px] px-8">
            {/* Section heading */}
            <div className="mb-16">
              <p className="text-[14px] font-semibold text-violet-700 dark:text-violet-400">
                블로그
              </p>
              <div className="mt-3 flex items-end justify-between">
                <h2 className="text-[36px] font-semibold text-[#101828] dark:text-white" style={{ lineHeight: "44px" }}>
                  From the blog
                </h2>
              </div>
              <p className="mt-4 text-[20px] leading-[30px] text-[#475467] dark:text-gray-400">
                최신 업계 소식, 인터뷰, 기술, 그리고 다양한 리소스를 만나보세요.
              </p>
            </div>

            {/* Cards */}
            <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((p) => (
                <PostCard key={p.slug} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
