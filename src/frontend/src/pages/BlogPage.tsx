import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import { Calendar, Loader2, Search, User } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { BlogPost } from "../backend";
import AdPlaceholder from "../components/AdPlaceholder";
import { useActor } from "../hooks/useActor";

const PAGE_SIZE = 6;

export default function BlogPage() {
  const { actor } = useActor();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [page, setPage] = useState(1);

  const { data: posts = [], isLoading } = useQuery<BlogPost[]>({
    queryKey: ["blog-posts"],
    queryFn: () => actor!.getBlogPosts(),
    enabled: !!actor,
  });

  const categories = [
    "All",
    ...Array.from(new Set(posts.map((p) => p.category))),
  ];

  const filtered = posts.filter((p) => {
    const matchSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.content.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCategory === "All" || p.category === activeCategory;
    return matchSearch && matchCat && p.isPublished;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="container mx-auto px-4 py-10 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Blog & Articles</h1>
        <p className="text-muted-foreground mt-2">
          Exam tips, study strategies, and motivational content
        </p>
      </div>

      <AdPlaceholder variant="banner" className="mb-8" />

      <div className="relative mb-6 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search articles..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="pl-10"
        />
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map((cat) => (
          <button
            type="button"
            key={cat}
            onClick={() => {
              setActiveCategory(cat);
              setPage(1);
            }}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              activeCategory === cat
                ? "bg-primary text-white"
                : "bg-secondary text-secondary-foreground hover:bg-primary/10"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : paginated.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          No articles found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginated.map((post) => (
            <article
              key={post.title}
              className="bg-card border border-border rounded-xl overflow-hidden shadow-card hover:border-accent/30 hover:shadow-lg transition-all"
            >
              <div className="h-36 bg-gradient-to-br from-primary/10 via-primary/5 to-accent/10 flex items-center justify-center">
                <span className="text-5xl">📝</span>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <Badge
                    variant="secondary"
                    className="text-xs text-accent border-accent/20"
                  >
                    {post.category}
                  </Badge>
                </div>
                <h2 className="font-bold text-foreground leading-tight mb-2">
                  {post.title}
                </h2>
                <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
                  {post.content.substring(0, 150)}...
                </p>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {post.author}
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(
                      Number(post.createdAt) / 1_000_000,
                    ).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1 mt-3">
                  {post.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-secondary px-2 py-0.5 rounded-full text-muted-foreground"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <Link
                  to={`/blog/${posts.indexOf(post)}`}
                  className="block mt-4 text-accent text-sm font-medium hover:underline"
                >
                  Read More →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-10">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              type="button"
              key={`page-${i + 1}`}
              onClick={() => setPage(i + 1)}
              className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                page === i + 1
                  ? "bg-primary text-white"
                  : "bg-secondary text-secondary-foreground hover:bg-primary/10"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}

      <AdPlaceholder variant="in-content" className="mt-10" />
    </div>
  );
}
