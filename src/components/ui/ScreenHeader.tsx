import type { ReactNode } from "react";
import SplitText from "@/components/motion/SplitText";

/** Title block for the top-level tab screens. */
export default function ScreenHeader({
  eyebrow,
  title,
  action,
}: {
  eyebrow: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex items-end justify-between gap-4 px-5 pb-5 pt-[calc(1.5rem+env(safe-area-inset-top,0px))]">
      <div className="min-w-0">
        <p className="eyebrow" data-reveal="fade">
          {eyebrow}
        </p>
        <SplitText as="h1" text={title} className="font-display mt-1 block text-[2.25rem] font-medium leading-[1.1] text-ink" delay={0.05} />
      </div>
      {action}
    </header>
  );
}
