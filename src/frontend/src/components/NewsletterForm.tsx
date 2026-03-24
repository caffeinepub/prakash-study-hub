import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Mail } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";

export default function NewsletterForm() {
  const { actor } = useActor();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor || !email) return;
    setLoading(true);
    try {
      await actor.subscribeNewsletter(email);
      setSubscribed(true);
      setEmail("");
      toast.success("You have successfully subscribed to our newsletter!");
    } catch {
      toast.error("Subscription failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-12 bg-primary/5">
      <div className="container mx-auto px-4 text-center max-w-xl">
        <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
          <Mail className="w-6 h-6 text-accent" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Stay Updated
        </h2>
        <p className="text-muted-foreground mb-6 text-sm">
          Get the latest study materials, exam notifications, and tips delivered
          to your inbox.
        </p>
        {subscribed ? (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 text-green-700 dark:text-green-400 font-medium">
            ✓ You're subscribed! Watch your inbox for updates.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="flex-1"
            />
            <Button
              type="submit"
              disabled={loading}
              className="bg-accent hover:bg-accent/90 text-white shrink-0"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Subscribe"
              )}
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
