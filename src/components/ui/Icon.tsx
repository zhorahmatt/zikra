import { ICON_DATA, type IconName } from "@/components/ui/icon-data";

export type { IconName };

/** Phosphor icons (Iconify), bundled so they work offline. Decorative by default. */
export default function Icon({
  name,
  size = 24,
  className,
  label,
}: {
  name: IconName;
  size?: number;
  className?: string;
  /** Give a label only when the icon is the sole content of a control. */
  label?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 256 256"
      fill="currentColor"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      style={{ flexShrink: 0 }}
      dangerouslySetInnerHTML={{ __html: ICON_DATA[name] }}
    />
  );
}
