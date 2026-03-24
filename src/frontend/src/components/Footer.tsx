import {
  BookOpen,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Twitter,
  Youtube,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-foreground text-background/80 mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-background">
                Prakash Study Hub
              </span>
            </div>
            <p className="text-sm leading-relaxed opacity-70">
              Your trusted partner for Nepal government exam preparation.
              Quality study materials for Loksewa, Computer Operator, and more.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-semibold text-background mb-3">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              {[
                ["/", "Home"],
                ["/study-materials", "Study Materials"],
                ["/blog", "Blog"],
                ["/quiz", "Practice Quiz"],
                ["/resources", "Resources"],
              ].map(([to, label]) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="opacity-70 hover:opacity-100 hover:text-accent transition-opacity"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-background mb-3">Contact</h4>
            <ul className="space-y-2 text-sm opacity-70">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4" /> prakash@studyhub.np
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4" /> +977-9800000000
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4" /> Kathmandu, Nepal
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-semibold text-background mb-3">Follow Us</h4>
            <div className="flex gap-3">
              {[
                { icon: Facebook, label: "Facebook", href: "#" },
                { icon: Youtube, label: "YouTube", href: "#" },
                { icon: Twitter, label: "Twitter", href: "#" },
                { icon: Instagram, label: "Instagram", href: "#" },
              ].map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-full bg-background/10 hover:bg-accent flex items-center justify-center transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
            <p className="mt-4 text-sm opacity-60">
              © {new Date().getFullYear()} Prakash Study Hub. All rights
              reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
