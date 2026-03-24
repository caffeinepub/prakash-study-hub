import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Facebook,
  Instagram,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  Twitter,
  Youtube,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";

export default function ContactPage() {
  const { actor } = useActor();
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor) return;
    setLoading(true);
    try {
      await actor.submitContact(
        form.name,
        form.email,
        form.subject,
        form.message,
      );
      setSubmitted(true);
      toast.success("Message sent! Prakash will get back to you soon.");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch {
      toast.error("Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 animate-fade-in">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-foreground">Get In Touch</h1>
        <p className="text-muted-foreground mt-2">
          Have questions? Reach out to Prakash Pandey directly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
        {/* Contact Form */}
        <div className="bg-card border border-border rounded-2xl p-8 shadow-card">
          <h2 className="text-xl font-bold text-foreground mb-6">
            Send a Message
          </h2>
          {submitted ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mx-auto mb-4">
                <Send className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="font-bold text-foreground mb-2">Message Sent!</h3>
              <p className="text-muted-foreground text-sm">
                Thank you for reaching out. Prakash will respond within 24
                hours.
              </p>
              <Button
                className="mt-4"
                variant="outline"
                onClick={() => setSubmitted(false)}
              >
                Send Another
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Ramesh Sharma"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="subject">Subject *</Label>
                <Input
                  id="subject"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="Question about study materials"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="message">Message *</Label>
                <Textarea
                  id="message"
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Your message here..."
                  rows={5}
                  required
                />
              </div>
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-accent hover:bg-accent/90 text-white"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Send className="w-4 h-4 mr-2" />
                )}
                {loading ? "Sending..." : "Send Message"}
              </Button>
            </form>
          )}
        </div>

        {/* Info */}
        <div className="space-y-6">
          <div className="bg-card border border-border rounded-2xl p-6 shadow-card">
            <h2 className="text-xl font-bold text-foreground mb-4">
              Contact Information
            </h2>
            <div className="space-y-3">
              {[
                { icon: Mail, label: "Email", value: "prakash@studyhub.np" },
                { icon: Phone, label: "Phone", value: "+977-9800000000" },
                { icon: MapPin, label: "Location", value: "Kathmandu, Nepal" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="font-medium text-foreground text-sm">
                      {value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-6 shadow-card">
            <h2 className="text-xl font-bold text-foreground mb-4">
              Find Me Online
            </h2>
            <div className="space-y-3">
              {[
                {
                  icon: Facebook,
                  label: "Facebook",
                  handle: "@PrakashStudyHub",
                  href: "#",
                  color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20",
                },
                {
                  icon: Youtube,
                  label: "YouTube",
                  handle: "@PrakashPandeyEdu",
                  href: "#",
                  color: "text-red-600 bg-red-50 dark:bg-red-900/20",
                },
                {
                  icon: Twitter,
                  label: "Twitter / X",
                  handle: "@PrakashPandey",
                  href: "#",
                  color: "text-sky-600 bg-sky-50 dark:bg-sky-900/20",
                },
                {
                  icon: Instagram,
                  label: "Instagram",
                  handle: "@prakash.studyhub",
                  href: "#",
                  color: "text-pink-600 bg-pink-50 dark:bg-pink-900/20",
                },
              ].map(({ icon: Icon, label, handle, href, color }) => (
                <a
                  key={label}
                  href={href}
                  className="flex items-center gap-3 group"
                >
                  <div
                    className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="font-medium text-sm text-foreground group-hover:text-accent transition-colors">
                      {handle}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
