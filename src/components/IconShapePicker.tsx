import { getIconShapePath, type BadgeIconShape } from '../lib/badge';

const SHAPE_ITEMS: ReadonlyArray<{ value: BadgeIconShape; label: string }> = [
  { value: 'superellipse', label: 'Superellipse icon' },
  { value: 'ios', label: 'iOS icon' },
  { value: 'circle', label: 'Circle icon' },
  { value: 'square', label: 'Square icon' },
];

interface IconShapePickerProps {
  value: BadgeIconShape;
  onChange: (shape: BadgeIconShape) => void;
}

export function IconShapePicker({ value, onChange }: IconShapePickerProps) {
  return (
    <div role="group" aria-label="Icon shape" className="flex items-center gap-4">
      {SHAPE_ITEMS.map(({ value: shape, label }) => {
        const active = shape === value;
        const path = getIconShapePath(shape, 28);
        return (
          <button
            key={shape}
            type="button"
            aria-pressed={active}
            aria-label={label}
            title={label}
            onClick={() => onChange(shape)}
            className={`group flex size-8 cursor-pointer items-center justify-center transition-transform hover:scale-105 focus-visible:outline-none`}
          >
            <svg
              width={32}
              height={32}
              viewBox="-2 -2 32 32"
              aria-hidden="true"
              className="overflow-visible"
            >
              <path
                d={path}
                strokeWidth={active ? 1.5 : 1.25}
                className={
                  active
                    ? 'fill-neutral-900 stroke-neutral-900 drop-shadow-[0_2px_6px_rgba(0,0,0,0.2)] dark:fill-white dark:stroke-white dark:drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]'
                    : 'fill-neutral-900/15 stroke-neutral-900/35 transition-colors group-hover:fill-neutral-900/30 group-hover:stroke-neutral-900/55 dark:fill-white/15 dark:stroke-white/35 dark:group-hover:fill-white/30 dark:group-hover:stroke-white/55'
                }
              />
            </svg>
          </button>
        );
      })}
    </div>
  );
}
