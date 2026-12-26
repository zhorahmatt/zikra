"use client";

import { memo } from "react";
import Icon from "@/components/ui/Icon";
import type { DzikrItem } from "@/lib/dzikr";

interface DzikrCardProps {
  item: DzikrItem;
  index: number;
  active: boolean;
  done: boolean;
  count: number;
  target: number;
  showLatin: boolean;
  showTranslation: boolean;
  onCount: (index: number) => void;
  onFawaid: (index: number) => void;
}

/** One dzikir: Arabic first, then (optionally) transliteration and meaning. */
function DzikrCard({
  item,
  index,
  active,
  done,
  count,
  target,
  showLatin,
  showTranslation,
  onCount,
  onFawaid,
}: DzikrCardProps) {
  const repeats = target > 1;
  const statusLabel = done ? "Selesai" : repeats ? `${count}/${target}` : "Tandai";

  return (
    <article
      id={`dzikr-${index}`}
      data-index={index}
      data-active={active}
      data-reveal="fade-up"
      className="card reader-card scroll-mt-32 p-5"
      aria-current={active ? "true" : undefined}
    >
      <header className="flex items-start gap-3">
        <span
          className={`tabular grid h-8 w-8 shrink-0 place-items-center rounded-full text-[0.8125rem] font-bold transition-colors duration-500 ${
            done ? "bg-brand-2 text-on-brand" : "bg-brand-soft text-brand"
          }`}
          aria-hidden="true"
        >
          {done ? <Icon name="check-line" size={17} /> : index + 1}
        </span>
        <div className="min-w-0 flex-1 pt-0.5">
          <h2 className="text-base font-bold leading-snug text-ink">{item.title}</h2>
          <p className="mt-0.5 truncate text-xs text-ink-3">{item.source}</p>
        </div>
        <button
          type="button"
          onClick={() => onCount(index)}
          disabled={done}
          className={`chip tabular min-h-9 px-3.5 transition-colors duration-300 ${done ? "bg-brand-2 text-on-brand" : "chip-brand"}`}
          aria-label={
            done
              ? `${item.title} selesai`
              : repeats
                ? `Hitung ${item.title}, ${count} dari ${target}`
                : `Tandai ${item.title} selesai`
          }
        >
          {statusLabel}
        </button>
      </header>

      <div className="reader-card-body mt-4">
        <p className="arabic-text" lang="ar">
          {item.arabic}
        </p>

        {showLatin ? <p className="latin-text mt-4 border-l-2 border-line pl-3.5">{item.latin}</p> : null}

        {showTranslation ? (
          <>
            <div className="my-4 h-px bg-line" aria-hidden="true" />
            <p className="translation-text">{item.translation}</p>
          </>
        ) : null}

        <footer className="mt-4 flex flex-wrap items-center gap-2">
          {item.notes ? (
            <span className="chip chip-muted max-w-full items-start whitespace-normal rounded-2xl text-left leading-snug">
              <Icon name="restart" size={14} className="mt-px" />
              <span className="min-w-0">{item.notes}</span>
            </span>
          ) : null}
          {item.fawaid ? (
            <button type="button" onClick={() => onFawaid(index)} className="chip chip-ember min-h-8">
              <Icon name="lightbulb" size={15} />
              Keutamaan
            </button>
          ) : null}
        </footer>
      </div>
    </article>
  );
}

export default memo(DzikrCard);
