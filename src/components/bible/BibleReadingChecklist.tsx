"use client";

import { useCallback, useState, useSyncExternalStore } from "react";

type ReadingSession = {
  range: string;
  title: string;
};

type BibleReadingChecklistProps = {
  bookId: string;
  bookTitle: string;
  rangeLabel: string;
  sessions: ReadingSession[];
  editionNote: string;
  pdfHref: string;
};

function readProgress(keyPrefix: string, sessions: ReadingSession[]) {
  try {
    return sessions
      .filter(({ range }) => window.localStorage.getItem(keyPrefix + range) === "1")
      .map(({ range }) => range)
      .join(",");
  } catch {
    return undefined;
  }
}

function getServerSnapshot() {
  return "";
}

export function BibleReadingChecklist({
  bookId,
  bookTitle,
  rangeLabel,
  sessions,
  editionNote,
  pdfHref,
}: BibleReadingChecklistProps) {
  const storageKeyPrefix = `daily-oratory-bible-reading-v1:${bookId}:`;
  const getSnapshot = useCallback(() => readProgress(storageKeyPrefix, sessions), [storageKeyPrefix, sessions]);
  const subscribe = useCallback((onChange: () => void) => {
    function onStorage(event: StorageEvent) {
      if (event.key === null || event.key.startsWith(storageKeyPrefix)) onChange();
    }

    window.addEventListener("storage", onStorage);
    window.addEventListener(storageKeyPrefix, onChange);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(storageKeyPrefix, onChange);
    };
  }, [storageKeyPrefix]);

  const savedProgress = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [visitProgress, setVisitProgress] = useState<string[] | null>(null);
  const [clearFailed, setClearFailed] = useState(false);
  const completed = new Set(visitProgress ?? (savedProgress ? savedProgress.split(",") : []));
  const completedCount = sessions.filter(({ range }) => completed.has(range)).length;
  const visitOnly = savedProgress === undefined || visitProgress !== null;
  const countId = `${bookId}-checklist-count`;

  function updateSession(range: string, checked: boolean) {
    const next = new Set(completed);
    if (checked) next.add(range);
    else next.delete(range);

    if (visitOnly) {
      setVisitProgress([...next]);
      return;
    }

    try {
      const key = storageKeyPrefix + range;
      if (checked) window.localStorage.setItem(key, "1");
      else window.localStorage.removeItem(key);
      window.dispatchEvent(new Event(storageKeyPrefix));
    } catch {
      setVisitProgress([...next]);
    }
  }

  function clearProgress() {
    try {
      for (const { range } of sessions) window.localStorage.removeItem(storageKeyPrefix + range);
      setVisitProgress(null);
      setClearFailed(false);
      window.dispatchEvent(new Event(storageKeyPrefix));
    } catch {
      setVisitProgress([]);
      setClearFailed(true);
    }
  }

  return (
    <details className="mt-6 rounded-xl border border-gold/50 bg-ivory/80 p-2">
      <summary aria-describedby={countId} className="focus-ring min-h-12 cursor-pointer rounded-lg px-4 py-3 text-sm font-bold text-navy hover:bg-white/70">
        Reading checklist<span className="sr-only"> for {bookTitle}</span>
        <span id={countId} aria-hidden="true" className="ml-2 text-xs font-semibold text-muted">
          {completedCount} of {sessions.length} complete
        </span>
      </summary>
      <div className="space-y-4 border-t border-stone/80 px-4 pb-4 pt-4 text-sm leading-6 text-muted">
        {!editionNote.startsWith("This plan follows Douay-Rheims numbering.") &&
          <p>Reading ranges follow the Douay-Rheims Bible.</p>}
        <p>{editionNote}</p>
        <fieldset>
          <legend className="sr-only">{bookTitle} reading sessions</legend>
          <ul className="divide-y divide-stone/80">
            {sessions.map(({ range, title }) => (
              <li key={range}>
                <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5">
                  <input
                    type="checkbox"
                    className="focus-ring mt-1 size-4 shrink-0 accent-burgundy"
                    checked={completed.has(range)}
                    onChange={(event) => updateSession(range, event.currentTarget.checked)}
                  />
                  <span>
                    <span className="font-semibold text-navy">
                      {range.includes("-") ? rangeLabel : rangeLabel.slice(0, -1)} {range}
                    </span>
                    <span>{" "}{title}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
        <div>
          <p role="status" className="font-semibold text-navy">
            {completedCount} of {sessions.length} sessions complete
          </p>
          <p>{visitOnly ? "Progress is available for this visit and may reset when you reload." : "Progress is saved in this browser."}</p>
          {clearFailed && <p role="status">Saved progress could not be cleared and may return after reload.</p>}
        </div>
        <div className="flex flex-wrap items-center gap-x-5">
          <a
            href={pdfHref}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring inline-flex min-h-11 items-center font-semibold text-navy underline-offset-4 hover:text-burgundy hover:underline"
          >
            Open printable guide (PDF)<span className="sr-only"> for {bookTitle} in a new tab</span>
          </a>
          <button
            type="button"
            onClick={clearProgress}
            className="focus-ring min-h-11 font-semibold text-navy underline-offset-4 hover:text-burgundy hover:underline"
          >
            Clear progress<span className="sr-only"> for {bookTitle}</span>
          </button>
        </div>
      </div>
    </details>
  );
}
