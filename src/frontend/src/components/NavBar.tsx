import { Button } from "@/components/ui/button";
import { BookOpen, Lock, Menu, Moon, Sun, X } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTheme } from "../contexts/ThemeContext";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/study-materials", label: "Study Materials" },
  { to: "/blog", label: "Blog" },
  { to: "/quiz", label: "Practice Quiz" },
  { to: "/resources", label: "Resources" },
  { to: "/contact", label: "Contact" },
];

export default function NavBar() {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full bg-card/95 backdrop-blur border-b border-border shadow-xs">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2 font-bold text-lg text-primary"
        >
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <span className="hidden sm:block">Prakash Study Hub</span>
          <span className="sm:hidden">PSH</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors hover:text-accent ${
                location.pathname === link.to
                  ? "text-accent font-semibold"
                  : "text-muted-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            to="/admin"
            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-1 hover:text-accent ${
              location.pathname === "/admin"
                ? "text-accent font-semibold"
                : "text-muted-foreground"
            }`}
          >
            <Lock className="w-3 h-3" /> Admin
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
          <Button
            asChild
            size="sm"
            className="hidden md:flex bg-accent hover:bg-accent/90 text-white"
          >
            <Link to="/study-materials">Get Started</Link>
          </Button>
          <button
            type="button"
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-md hover:bg-muted"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-card border-t border-border px-4 py-3 flex flex-col gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={`px-3 py-2 rounded-md text-sm font-medium ${
                location.pathname === link.to
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            to="/admin"
            onClick={() => setMobileOpen(false)}
            className="px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:bg-muted flex items-center gap-1"
          >
            <Lock className="w-3 h-3" /> Admin Panel
          </Link>
        </div>
      )}
    </header>
  );
}
