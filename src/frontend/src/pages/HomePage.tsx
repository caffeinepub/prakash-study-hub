import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  Building2,
  ChevronRight,
  FileText,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { BlogPost, StudyMaterial } from "../backend";
import AdPlaceholder from "../components/AdPlaceholder";
import AffiliateSection from "../components/AffiliateSection";
import NewsletterForm from "../components/NewsletterForm";
import { useActor } from "../hooks/useActor";

export default function HomePage() {
  const { actor } = useActor();

  const { data: posts = [] } = useQuery<BlogPost[]>({
    queryKey: ["blog-posts"],
    queryFn: () => actor!.getBlogPosts(),
    enabled: !!actor,
  });

  const { data: materials = [] } = useQuery<StudyMaterial[]>({
    queryKey: ["study-materials"],
    queryFn: () => actor!.getStudyMaterials(null),
    enabled: !!actor,
  });

  const latestPosts = posts.slice(0, 3);
  const featuredMaterials = materials.slice(0, 4);

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="hero-gradient text-white relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 70% 50%, white 0%, transparent 60%)",
          }}
        />
        <div className="container mx-auto px-4 py-20 md:py-28 relative">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur rounded-full px-4 py-1.5 text-sm mb-6">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              1,000+ Students Enrolled
            </div>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">
              Ace Your Nepal Government Exams with
              <span className="text-accent"> Prakash Study Hub</span>
            </h1>
            <p className="text-lg text-white/80 mb-8 leading-relaxed">
              Comprehensive study materials for Loksewa, Computer Operator,
              Banking exams, and General Knowledge. Expert guidance from Prakash
              Pandey.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                asChild
                size="lg"
                className="bg-accent hover:bg-accent/90 text-white"
              >
                <Link to="/study-materials">
                  Explore Materials <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10 bg-transparent"
              >
                <Link to="/quiz">Take a Quiz</Link>
              </Button>
            </div>
            <div className="flex gap-8 mt-10">
              {(["500+", "200+", "50+"] as const).map((num, i) => {
                const labels = [
                  "Study Notes",
                  "Quiz Questions",
                  "PDFs Available",
                ];
                return (
                  <div key={labels[i]}>
                    <div className="text-2xl font-bold text-accent">{num}</div>
                    <div className="text-sm text-white/70">{labels[i]}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-6">
        <AdPlaceholder variant="banner" />
      </div>

      {/* Exam Categories */}
      <section className="container mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-foreground">
            Popular Exam Categories
          </h2>
          <p className="text-muted-foreground mt-2">
            Focused preparation for Nepal's top competitive exams
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Building2,
              title: "Loksewa / Civil Service",
              desc: "Complete notes, past papers, and tips for PSC and Loksewa exams.",
              colorClass: "text-blue-600 bg-blue-50 dark:bg-blue-900/20",
            },
            {
              icon: Brain,
              title: "Computer Operator",
              desc: "Technical notes, MS Office, programming concepts, and typing practice.",
              colorClass: "text-purple-600 bg-purple-50 dark:bg-purple-900/20",
            },
            {
              icon: BookOpen,
              title: "General Knowledge",
              desc: "Nepal GK, World GK, Current Affairs and Science & Technology.",
              colorClass: "text-green-600 bg-green-50 dark:bg-green-900/20",
            },
          ].map(({ icon: Icon, title, desc, colorClass }) => (
            <div
              key={title}
              className="bg-card border border-border rounded-xl p-6 shadow-card hover:border-accent/30 hover:shadow-lg transition-all"
            >
              <div
                className={`w-12 h-12 rounded-lg ${colorClass} flex items-center justify-center mb-4`}
              >
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-foreground mb-2">
                {title}
              </h3>
              <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
                {desc}
              </p>
              <Link
                to="/study-materials"
                className="text-accent text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all"
              >
                Explore <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Materials */}
      <section className="bg-secondary/30 py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-foreground">
                Featured Study Materials
              </h2>
              <p className="text-muted-foreground text-sm mt-1">
                Hand-picked resources for exam success
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/study-materials">View All</Link>
            </Button>
          </div>
          {featuredMaterials.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {["sk1", "sk2", "sk3", "sk4"].map((k) => (
                <div
                  key={k}
                  className="bg-card border border-border rounded-xl overflow-hidden shadow-card"
                >
                  <div className="h-28 bg-gradient-to-br from-primary/10 to-accent/10" />
                  <div className="p-4">
                    <div className="h-4 bg-muted rounded animate-pulse mb-2" />
                    <div className="h-3 bg-muted rounded animate-pulse w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {featuredMaterials.map((mat) => (
                <div
                  key={mat.title}
                  className="bg-card border border-border rounded-xl overflow-hidden shadow-card hover:shadow-lg transition-shadow"
                >
                  <div className="h-28 bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                    <FileText className="w-10 h-10 text-primary/40" />
                  </div>
                  <div className="p-4">
                    <span className="text-xs font-medium text-accent">
                      {mat.category}
                    </span>
                    <h3 className="font-semibold text-foreground text-sm mt-1 leading-tight">
                      {mat.title}
                    </h3>
                    <p className="text-muted-foreground text-xs mt-1 line-clamp-2">
                      {mat.description}
                    </p>
                    <div className="flex items-center justify-between mt-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          mat.isFree
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
                        }`}
                      >
                        {mat.isFree ? "Free" : "Premium"}
                      </span>
                      <Link
                        to="/study-materials"
                        className="text-accent text-xs font-medium hover:underline"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Bio */}
      <section className="container mx-auto px-4 py-16">
        <div className="flex flex-col md:flex-row items-center gap-10 max-w-4xl mx-auto">
          <div className="shrink-0">
            <div className="w-40 h-40 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
              <Users className="w-16 h-16 text-white" />
            </div>
          </div>
          <div>
            <span className="text-accent text-sm font-semibold uppercase tracking-wide">
              Meet Your Instructor
            </span>
            <h2 className="text-3xl font-bold text-foreground mt-2 mb-4">
              Prakash Pandey
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              A passionate educator with 8+ years of experience helping students
              crack Nepal's most competitive government exams. Prakash has
              mentored over 1,000 students who have successfully cleared
              Loksewa, Computer Operator, and Banking exams.
            </p>
            <div className="flex flex-wrap gap-3">
              {[
                "8+ Years Experience",
                "1000+ Students",
                "Ex-Government Officer",
                "Master in Public Admin",
              ].map((tag) => (
                <span
                  key={tag}
                  className="bg-primary/10 text-primary text-xs px-3 py-1 rounded-full font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Latest Blog */}
      {latestPosts.length > 0 && (
        <section className="bg-secondary/20 py-12">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-foreground">
                Latest Articles
              </h2>
              <Button asChild variant="outline" size="sm">
                <Link to="/blog">View All</Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {latestPosts.map((post) => (
                <div
                  key={post.title}
                  className="bg-card border border-border rounded-xl p-5 shadow-card hover:border-accent/30 transition-colors"
                >
                  <span className="text-xs font-semibold text-accent uppercase">
                    {post.category}
                  </span>
                  <h3 className="font-bold text-foreground mt-2 mb-2 leading-tight">
                    {post.title}
                  </h3>
                  <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                    {post.content.substring(0, 120)}...
                  </p>
                  <Link
                    to="/blog"
                    className="text-accent text-sm font-medium hover:underline flex items-center gap-1"
                  >
                    Read More <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="container mx-auto px-4 py-6">
        <AdPlaceholder variant="in-content" />
      </div>

      {/* Quiz CTA */}
      <section className="container mx-auto px-4 py-8">
        <div className="bg-gradient-to-r from-primary to-primary/80 rounded-2xl p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 text-white">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold mb-2">
              Test Your Knowledge
            </h2>
            <p className="opacity-80">
              Take our free practice quizzes for GK, Computer, and Government
              Exams.
            </p>
            <div className="flex gap-6 mt-4">
              {(["15+", "200+", "Free"] as const).map((v, i) => {
                const labels = ["Quiz Categories", "Questions", "Access"];
                return (
                  <div key={labels[i]}>
                    <div className="text-xl font-bold text-accent">{v}</div>
                    <div className="text-xs opacity-70">{labels[i]}</div>
                  </div>
                );
              })}
            </div>
          </div>
          <Button
            asChild
            size="lg"
            className="bg-accent hover:bg-accent/90 text-white shrink-0"
          >
            <Link to="/quiz">
              Start Quiz <Award className="ml-2 w-4 h-4" />
            </Link>
          </Button>
        </div>
      </section>

      <AffiliateSection />
      <NewsletterForm />

      <div className="container mx-auto px-4 py-6">
        <AdPlaceholder variant="banner" />
      </div>
    </div>
  );
}
