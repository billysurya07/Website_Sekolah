type ExpandableTextProps = {
  text: string | null | undefined;
  maxLength?: number;
  className?: string;
};

export function ExpandableText({
  text,
  maxLength = 180,
  className = "",
}: ExpandableTextProps) {
  const content = text?.trim();
  if (!content) return null;

  if (content.length <= maxLength) {
    return <p className={className || undefined}>{content}</p>;
  }

  const preview = `${content.slice(0, maxLength).trimEnd()}…`;
  const classes = ["expandable-text", className].filter(Boolean).join(" ");

  return (
    <details className={classes}>
      <summary>
        <span className="expandable-preview">{preview}</span>
        <span className="expandable-label">
          <span className="expandable-open">Selengkapnya →</span>
          <span className="expandable-close">Lebih sedikit ↑</span>
        </span>
      </summary>
      <p className="expandable-full-text">{content}</p>
    </details>
  );
}
