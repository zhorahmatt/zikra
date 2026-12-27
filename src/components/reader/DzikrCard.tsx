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
      className="card reader-card scroll-mt-36"
      aria-current={active ? "true" : undefined}
    >
      <header className="reader-card-head flex items-center gap-3 px-4 py-3">
        <span
          className={`tabular grid h-9 w-9 shrink-0 place-items-center rounded-[36%] text-[0.9375rem] font-bold transition-colors duration-500 ${
            done ? "bg-brand text-on-brand" : "bg-card text-brand"
          }`}
          aria-hidden="true"
        >
          {done ? <Icon name="check-line" size={19} /> : index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[1.0625rem] font-bold leading-snug text-ink">{item.title}</h2>
          <p className="truncate text-[0.8125rem] text-ink-3">{item.source}</p>
        </div>
        <button
          type="button"
          onClick={() => onCount(index)}
          disabled={done}
          className={`chip tabular min-h-9 px-3.5 transition-colors duration-300 ${done ? "bg-brand text-on-brand" : "bg-card text-brand"}`}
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

      <div className="reader-card-body px-5 pb-5 pt-3">
        <p className="arabic-text" lang="ar">
          {item.arabic}
        </p>

        {showLatin ? <p className="latin-text mt-4 border-l-[3px] border-brand-2 pl-3.5">{item.latin}</p> : null}

        {showTranslation ? (
          <>
            <div className="my-4 h-px bg-line" aria-hidden="true" />
            <p className="translation-text">{item.translation}</p>
          </>
        ) : null}

        <footer className="mt-4 flex flex-wrap items-center gap-2">
          {item.notes ? (
            <span className="chip chip-muted max-w-full items-start whitespace-normal rounded-2xl text-left leading-snug">
              <Icon name="repeat" size={15} className="mt-px" />
              <span className="min-w-0">{item.notes}</span>
            </span>
          ) : null}
          {item.fawaid ? (
            <button type="button" onClick={() => onFawaid(index)} className="chip chip-ember min-h-8">
              <Icon name="lightbulb" size={16} />
              Keutamaan
            </button>
          ) : null}
        </footer>
      </div>
    </article>
  );
}

export default memo(DzikrCard);
