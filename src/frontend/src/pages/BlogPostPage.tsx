import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Calendar, Loader2, Tag, User } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import type { BlogPost } from "../backend";
import AdPlaceholder from "../components/AdPlaceholder";
import { useActor } from "../hooks/useActor";

export default function BlogPostPage() {
  const { actor } = useActor();
  const { id } = useParams<{ id: string }>();

  const { data: posts = [], isLoading } = useQuery<BlogPost[]>({
    queryKey: ["blog-posts"],
    queryFn: () => actor!.getBlogPosts(),
    enabled: !!actor,
  });

  const post = posts[Number(id || 0)];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-muted-foreground">Article not found.</p>
        <Button asChild className="mt-4">
          <Link to="/blog">Back to Blog</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-4xl animate-fade-in">
      <Button asChild variant="ghost" size="sm" className="mb-6">
        <Link to="/blog">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Blog
        </Link>
      </Button>

      <article>
        <Badge
          variant="secondary"
          className="text-accent border-accent/20 mb-3"
        >
          {post.category}
        </Badge>
        <h1 className="text-3xl md:text-4xl font-bold text-foreground leading-tight mb-4">
          {post.title}
        </h1>
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
          <span className="flex items-center gap-1">
            <User className="w-4 h-4" />
            {post.author}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            {new Date(Number(post.createdAt) / 1_000_000).toLocaleDateString()}
          </span>
        </div>

        <div className="h-48 md:h-64 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mb-8">
          <span className="text-6xl">📝</span>
        </div>

        <AdPlaceholder variant="in-content" className="mb-6" />

        <div className="prose prose-lg dark:prose-invert max-w-none">
          {post.content.split("\n").map((para) =>
            para.trim() ? (
              <p key={para} className="text-foreground/90 leading-relaxed mb-4">
                {para}
              </p>
            ) : null,
          )}
        </div>

        <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-border">
          <Tag className="w-4 h-4 text-muted-foreground" />
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs bg-secondary px-3 py-1 rounded-full text-muted-foreground"
            >
              #{tag}
            </span>
          ))}
        </div>
      </article>

      {posts.length > 1 && (
        <div className="mt-12">
          <h2 className="text-xl font-bold text-foreground mb-6">
            Related Articles
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {posts
              .filter((_, i) => i !== Number(id))
              .slice(0, 2)
              .map((related) => (
                <Link
                  key={related.title}
                  to={`/blog/${posts.indexOf(related)}`}
                  className="bg-card border border-border rounded-xl p-4 hover:border-accent/30 transition-colors"
                >
                  <span className="text-xs text-accent font-medium">
                    {related.category}
                  </span>
                  <h3 className="font-semibold text-foreground mt-1">
                    {related.title}
                  </h3>
                  <p className="text-muted-foreground text-sm mt-1 line-clamp-2">
                    {related.content.substring(0, 100)}...
                  </p>
                </Link>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
