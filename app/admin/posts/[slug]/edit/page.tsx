import { getPostBySlug } from "@/lib/posts";
import PostEditor from "@/components/admin/PostEditor";
import { notFound } from "next/navigation";

export default async function EditPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <PostEditor
      mode="edit"
      initialData={{
        slug: post.slug,
        title: post.title,
        date: post.date,
        description: post.description,
        tags: post.tags,
        content: post.content,
      }}
    />
  );
}
