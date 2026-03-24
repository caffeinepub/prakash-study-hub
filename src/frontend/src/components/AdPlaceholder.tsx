interface AdPlaceholderProps {
  variant?: "banner" | "sidebar" | "in-content";
  className?: string;
}

const sizes = {
  banner: { label: "Advertisement · 728×90", height: "h-20" },
  sidebar: { label: "Advertisement · 300×250", height: "h-48" },
  "in-content": { label: "Advertisement · 468×60", height: "h-16" },
};

export default function AdPlaceholder({
  variant = "banner",
  className = "",
}: AdPlaceholderProps) {
  const { label, height } = sizes[variant];
  return (
    <div
      className={`ad-placeholder border border-dashed border-border rounded-lg flex items-center justify-center ${height} ${className}`}
    >
      <div className="text-center">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="text-xs text-muted-foreground/60">Google AdSense</p>
      </div>
    </div>
  );
}
