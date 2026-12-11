import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface ActionMenuItem {
  id: string;
  label: string;
  hint?: string;
  dividerBefore?: boolean;
  onSelect: () => void | Promise<void>;
}

interface ActionMenuProps {
  label: string;
  items: ActionMenuItem[];
  emphasized?: boolean;
}

export function ActionMenu({ label, items, emphasized = false }: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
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

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex h-9 cursor-pointer items-center gap-1 rounded-md px-3 text-sm shadow-2xs transition-colors ${
          emphasized
            ? 'bg-neutral-900 font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200'
            : 'border border-neutral-200 bg-white/90 text-neutral-700 backdrop-blur-md hover:border-neutral-300 hover:bg-white hover:text-black dark:border-neutral-800 dark:bg-neutral-900/90 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-neutral-900 dark:hover:text-white'
        }`}
      >
        <span>{label}</span>
        <ChevronDown
          size={14}
          strokeWidth={1.8}
          className={`transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={label}
          className="absolute top-full right-0 z-50 mt-1 w-48 rounded-md border border-neutral-200 bg-white p-1 shadow-md dark:border-neutral-800 dark:bg-neutral-900"
        >
          {items.map((item) => (
            <div key={item.id}>
              {item.dividerBefore && (
                <div className="my-1 h-px bg-neutral-200 dark:bg-neutral-800" />
              )}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  void item.onSelect();
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded px-2 py-1.5 text-left text-sm text-neutral-700 hover:bg-neutral-100 hover:text-black dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
              >
                <span>{item.label}</span>
                {item.hint && (
                  <span className="font-mono text-xs text-neutral-400 dark:text-neutral-500">
                    {item.hint}
                  </span>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
