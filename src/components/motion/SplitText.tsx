/**
 * Renders text as masked words for a staggered reveal (see usePageMotion).
 * The parent keeps the full sentence as its accessible name; the split words
 * are decorative. Without JS or motion the words simply render in place.
 */
export default function SplitText({
  text,
  as: Tag = "span",
  className,
  delay,
}: {
  text: string;
  as?: "span" | "h1" | "h2" | "p";
  className?: string;
  delay?: number;
}) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <Tag className={className} aria-label={text} data-motion-text="words" data-motion-delay={delay}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} aria-hidden="true">
          <span className="motion-word-mask">
            <span className="motion-word">{word}</span>
          </span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
