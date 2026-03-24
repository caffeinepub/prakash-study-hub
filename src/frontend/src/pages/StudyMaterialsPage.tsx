import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Download, FileText, Loader2, Lock } from "lucide-react";
import { useState } from "react";
import type { StudyMaterial } from "../backend";
import AdPlaceholder from "../components/AdPlaceholder";
import { useActor } from "../hooks/useActor";

const CATEGORIES = [
  "All",
  "Government Exams",
  "Computer Operator",
  "General Knowledge",
];

export default function StudyMaterialsPage() {
  const { actor } = useActor();
  const [activeCategory, setActiveCategory] = useState("All");

  const { data: materials = [], isLoading } = useQuery<StudyMaterial[]>({
    queryKey: ["study-materials", activeCategory],
    queryFn: () =>
      actor!.getStudyMaterials(
        activeCategory === "All" ? null : activeCategory,
      ),
    enabled: !!actor,
  });

  return (
    <div className="container mx-auto px-4 py-10 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Study Materials</h1>
        <p className="text-muted-foreground mt-2">
          Comprehensive notes for Nepal government exam preparation
        </p>
      </div>

      <AdPlaceholder variant="banner" className="mb-8" />

      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIES.map((cat) => (
          <button
            type="button"
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              activeCategory === cat
                ? "bg-primary text-white"
                : "bg-secondary text-secondary-foreground hover:bg-primary/10"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="flex gap-6">
        <div className="flex-1">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : materials.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No materials found in this category.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {materials.map((mat) => (
                <div
                  key={mat.title}
                  className="bg-card border border-border rounded-xl p-5 shadow-card hover:border-accent/30 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium shrink-0 ${
                        mat.isFree
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                          : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
                      }`}
                    >
                      {mat.isFree ? "Free" : "Premium"}
                    </span>
                  </div>
                  <div className="mt-3">
                    <span className="text-xs text-accent font-medium">
                      {mat.category}
                    </span>
                    <h3 className="font-semibold text-foreground mt-1">
                      {mat.title}
                    </h3>
                    <p className="text-muted-foreground text-sm mt-1 leading-relaxed">
                      {mat.description}
                    </p>
                  </div>
                  <div className="mt-4">
                    {mat.isFree ? (
                      <Button
                        size="sm"
                        className="bg-primary hover:bg-primary/90 text-primary-foreground w-full"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download / View
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full border-orange-300 text-orange-600"
                        disabled
                      >
                        <Lock className="w-4 h-4 mr-2" />
                        Upgrade to Access
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="hidden lg:block w-72 shrink-0">
          <AdPlaceholder variant="sidebar" className="mb-6" />
          <div className="bg-card border border-border rounded-xl p-5">
            <h3 className="font-semibold text-foreground mb-3">
              Quick Access PDFs
            </h3>
            <ul className="space-y-2 text-sm">
              {[
                "Loksewa Model Paper 2080",
                "Computer Operator Sample Paper",
                "GK 500 Questions PDF",
                "Nepal Constitution Notes",
                "Banking Awareness Notes",
              ].map((pdf) => (
                <li
                  key={pdf}
                  className="flex items-center gap-2 text-muted-foreground hover:text-accent cursor-pointer transition-colors"
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  {pdf}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <AdPlaceholder variant="in-content" className="mt-8" />
    </div>
  );
}
