import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronsUpDown, Search } from 'lucide-react';
import { IconGlyph } from './IconGlyph';
import type { IconVariant, Platform } from '@podlink/icons';
import { ACTIVE_PLATFORMS, type BadgeIconShape } from '../lib/badge';

interface PlatformPickerProps {
  value: string;
  iconShape: BadgeIconShape;
  iconVariant: IconVariant;
  onChange: (platform: Platform) => void;
}

function normalizeQuery(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .trim();
}

export function PlatformPicker({ value, iconShape, iconVariant, onChange }: PlatformPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightIndex, setHighlightIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selected = useMemo(
    () => ACTIVE_PLATFORMS.find((p) => p.id === value) ?? ACTIVE_PLATFORMS[0],
    [value],
  );

  const filtered = useMemo(() => {
    const q = normalizeQuery(query);
    if (!q) return ACTIVE_PLATFORMS;
    return ACTIVE_PLATFORMS.filter((platform) => {
      if (normalizeQuery(platform.name).includes(q)) return true;
      if (normalizeQuery(platform.id).includes(q)) return true;
      return (platform.aliases ?? []).some((alias) => normalizeQuery(alias).includes(q));
    });
  }, [query]);

  useEffect(() => {
    setHighlightIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => searchInputRef.current?.focus());

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const selectPlatform = (platform: Platform) => {
    onChange(platform);
    setOpen(false);
    setQuery('');
  };

  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightIndex((i) => Math.min(filtered.length - 1, i + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightIndex((i) => Math.max(0, i - 1));
    } else if (event.key === 'Enter' && filtered[highlightIndex]) {
      event.preventDefault();
      selectPlatform(filtered[highlightIndex]);
    }
  };

  useEffect(() => {
    if (!open || !listRef.current) return;
    const item = listRef.current.querySelector<HTMLElement>(`[data-index="${highlightIndex}"]`);
    item?.scrollIntoView({ block: 'nearest' });
  }, [highlightIndex, open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-neutral-200 bg-white/90 px-2.5 text-left text-sm shadow-2xs backdrop-blur-md transition-colors hover:border-neutral-300 hover:bg-white focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-neutral-900/90 dark:hover:border-neutral-700 dark:hover:bg-neutral-900"
      >
        <span className="flex min-w-0 items-center gap-2">
          <IconGlyph
            platform={selected.id}
            shape={iconShape}
            variant={iconVariant}
            size={20}
            decorative
            className="shrink-0"
          />
          <span className="truncate font-medium">{selected.name}</span>
        </span>
        <ChevronsUpDown size={14} strokeWidth={1.8} className="shrink-0 text-neutral-400" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Choose platform"
          className="absolute top-full left-0 z-50 mt-1.5 w-full min-w-64 rounded-md border border-neutral-200 bg-white shadow-lg dark:border-neutral-800 dark:bg-neutral-900"
        >
          <div className="relative border-b border-neutral-200 dark:border-neutral-800">
            <Search
              size={14}
              strokeWidth={1.8}
              className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-neutral-400"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder={`Search ${ACTIVE_PLATFORMS.length} platforms...`}
              className="w-full bg-transparent py-2 pr-3 pl-8 text-sm placeholder:text-neutral-400 focus:outline-none dark:placeholder:text-neutral-500"
            />
          </div>

          <div ref={listRef} role="listbox" className="max-h-64 overflow-y-auto p-1">
            {filtered.length === 0 ? (
              <p className="py-6 text-center text-xs text-neutral-500 dark:text-neutral-400">
                No platforms found
              </p>
            ) : (
              filtered.map((platform, index) => {
                const isSelected = platform.id === selected.id;
                const isHighlighted = index === highlightIndex;
                return (
                  <button
                    key={platform.id}
                    type="button"
                    role="option"
                    data-index={index}
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlightIndex(index)}
                    onClick={() => selectPlatform(platform)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded px-2 py-1.5 text-left text-sm transition-colors ${
                      isHighlighted
                        ? 'bg-neutral-100 text-black dark:bg-neutral-800 dark:text-white'
                        : 'text-neutral-700 dark:text-neutral-300'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <IconGlyph
                        platform={platform.id}
                        shape={iconShape}
                        variant={iconVariant}
                        size={18}
                        decorative
                        className="shrink-0"
                      />
                      <span className="truncate">{platform.name}</span>
                    </span>
                    {isSelected && <Check size={14} strokeWidth={2} className="shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
