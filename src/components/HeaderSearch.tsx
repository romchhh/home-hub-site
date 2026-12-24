"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { Dictionary } from "@/dictionaries";
import { localePath, type Locale } from "@/lib/i18n";
import { mediaUrl } from "@/lib/mediaUrl";

type Suggestion = {
  slug: string;
  name: string;
  category: string;
  image: string;
  price: string | null;
};

export function HeaderSearch({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const s = dict.search;
  const router = useRouter();
  const pathname = usePathname();
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [openedOn, setOpenedOn] = useState(pathname);
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ query: string; results: Suggestion[]; failed?: boolean } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Close after the visitor has moved to another page.
  if (openedOn !== pathname) {
    setOpenedOn(pathname);
    setOpen(false);
  }

  const term = query.trim();
  const ready = term.length >= 2;

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    }
    function onPointer(e: PointerEvent) {
      if (e.target instanceof Node && !rootRef.current?.contains(e.target)) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !ready) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?locale=${locale}&q=${encodeURIComponent(term)}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error();
        const data = (await res.json()) as { results: Suggestion[] };
        setFound({ query: term, results: data.results });
      } catch {
        if (!controller.signal.aborted) setFound({ query: term, results: [], failed: true });
      }
    }, 180);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, ready, term, locale]);

  const allHref = `${localePath(locale, "/catalog")}?q=${encodeURIComponent(term)}`;

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!term) return;
    setOpen(false);
    router.push(allHref);
  }

  return (
    <div className="header-search" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="icon-btn icon-btn--sm header-saved-btn"
        aria-label={s.open}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.4">
          <circle cx="10.75" cy="10.75" r="6" />
          <path d="m15.25 15.25 4.5 4.5" strokeLinecap="round" />
        </svg>
      </button>
      {open ? (
        <div className="header-search-panel" id={panelId} role="search">
          <form onSubmit={onSubmit}>
            <input
              ref={inputRef}
              type="search"
              className="header-search-input"
              placeholder={s.placeholder}
              aria-label={s.open}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoComplete="off"
              enterKeyHint="search"
            />
          </form>
          <div aria-live="polite">
            {ready && found ? (
              found.results.length > 0 ? (
                <ul className="header-search-results">
                  {found.results.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={localePath(locale, `/catalog/${item.slug}`)}
                        className="header-search-result"
                        onClick={() => setOpen(false)}
                      >
                        <Image src={mediaUrl(item.image)} alt="" width={56} height={56} />
                        <span>
                          <strong>{item.name}</strong>
                          <small>{item.category}</small>
                        </span>
                        {item.price ? <em>{item.price}</em> : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : found.query === term ? (
                <p className="header-search-empty">{found.failed ? s.failed : s.empty}</p>
              ) : null
            ) : null}
          </div>
          {ready && found && found.results.length > 0 ? (
            <Link href={allHref} className="header-search-all" onClick={() => setOpen(false)}>
              {s.showAll}
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
