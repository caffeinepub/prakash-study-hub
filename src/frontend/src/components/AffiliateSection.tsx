import { Button } from "@/components/ui/button";
import { ExternalLink, Star } from "lucide-react";

const books = [
  {
    title: "Loksewa Complete Guide 2081",
    author: "Ram Prasad Bhattarai",
    price: "Rs. 450",
    rating: 4.8,
    category: "Government Exams",
  },
  {
    title: "Computer Operator Exam Book",
    author: "Sabin Acharya",
    price: "Rs. 380",
    rating: 4.7,
    category: "Computer",
  },
  {
    title: "Nepal GK & Samanya Gyan",
    author: "Binod Sharma",
    price: "Rs. 320",
    rating: 4.6,
    category: "General Knowledge",
  },
  {
    title: "Banking & Finance Preparation",
    author: "Prakash Dhakal",
    price: "Rs. 420",
    rating: 4.5,
    category: "Banking",
  },
];

export default function AffiliateSection() {
  return (
    <section className="py-12">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-foreground">
              Recommended Books
            </h2>
            <p className="text-muted-foreground text-sm mt-1">
              Handpicked resources for exam success
            </p>
          </div>
          <span className="text-xs bg-accent/10 text-accent px-3 py-1 rounded-full font-medium">
            Affiliate
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {books.map((book) => (
            <div
              key={book.title}
              className="bg-card border border-border rounded-xl p-4 shadow-card flex flex-col gap-3 hover:border-accent/30 transition-colors"
            >
              <div className="w-full h-28 bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg flex items-center justify-center">
                <span className="text-3xl">📚</span>
              </div>
              <div>
                <span className="text-xs text-accent font-medium">
                  {book.category}
                </span>
                <h3 className="font-semibold text-sm text-foreground mt-1 leading-tight">
                  {book.title}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {book.author}
                </p>
              </div>
              <div className="flex items-center justify-between mt-auto">
                <div>
                  <span className="font-bold text-foreground text-sm">
                    {book.price}
                  </span>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span className="text-xs text-muted-foreground">
                      {book.rating}
                    </span>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs h-7 px-2 border-accent text-accent hover:bg-accent hover:text-white"
                >
                  <ExternalLink className="w-3 h-3 mr-1" />
                  Buy
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
