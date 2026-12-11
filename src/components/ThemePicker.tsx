import { useEffect, useRef, useState } from 'react';
import type { BadgeConfig, BadgeTextTone, BadgeTheme } from '../lib/badge';
import { CustomThemePopover } from './CustomThemePopover';

const PRESET_THEMES: ReadonlyArray<{
  value: Exclude<BadgeTheme, 'custom'>;
  label: string;
  swatch: string;
  borderClass: string;
}> = [
  {
    value: 'light',
    label: 'Light theme',
    swatch: '#ffffff',
    borderClass: 'border-black/15 dark:border-white/25',
  },
  {
    value: 'dark',
    label: 'Dark theme',
    swatch: '#000000',
    borderClass: 'border-black/20 dark:border-white/25',
  },
  {
    value: 'charcoal',
    label: 'Charcoal theme',
    swatch: '#262626',
    borderClass: 'border-black/20 dark:border-white/30',
  },
];

const CONIC_WHEEL =
  'conic-gradient(from 0deg, #ff3b30, #ff9500, #ffcc00, #34c759, #007aff, #af52de, #ff2d55, #ff3b30)';

interface ThemePickerProps {
  config: BadgeConfig;
  onThemeChange: (theme: BadgeTheme) => void;
  onTextToneChange: (tone: BadgeTextTone) => void;
  onShowBackgroundChange: (enabled: boolean) => void;
  onBackgroundChange: (hex: string) => void;
  onShowBorderChange: (enabled: boolean) => void;
  onBorderColorChange: (hex: string) => void;
}

export function ThemePicker({
  config,
  onThemeChange,
  onTextToneChange,
  onShowBackgroundChange,
  onBackgroundChange,
  onShowBorderChange,
  onBorderColorChange,
}: ThemePickerProps) {
  const [customOpen, setCustomOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!customOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setCustomOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCustomOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [customOpen]);

  const activeRing =
    'ring-2 ring-neutral-900 ring-offset-2 ring-offset-white dark:ring-white dark:ring-offset-neutral-900';

  const isCustom = config.theme === 'custom';

  return (
    <div ref={containerRef} className="relative">
      {customOpen && (
        <div className="absolute right-0 bottom-full z-40 mb-3.5">
          <CustomThemePopover
            textTone={config.textTone}
            showBackground={config.showBackground}
            background={config.background}
            showBorder={config.showBorder}
            borderColor={config.borderColor}
            onTextToneChange={onTextToneChange}
            onShowBackgroundChange={onShowBackgroundChange}
            onBackgroundChange={onBackgroundChange}
            onShowBorderChange={onShowBorderChange}
            onBorderColorChange={onBorderColorChange}
          />
        </div>
      )}

      <div role="group" aria-label="Color theme" className="flex items-center gap-4">
        {PRESET_THEMES.map((preset) => {
          const active = config.theme === preset.value;
          return (
            <button
              key={preset.value}
              type="button"
              aria-pressed={active}
              aria-label={preset.label}
              title={preset.label}
              onClick={() => {
                onThemeChange(preset.value);
                setCustomOpen(false);
              }}
              style={{ backgroundColor: preset.swatch }}
              className={`size-8 cursor-pointer rounded-full border shadow-xs transition-transform hover:scale-105 focus-visible:outline-none ${preset.borderClass} ${
                active ? activeRing : ''
              }`}
            />
          );
        })}

        <button
          type="button"
          aria-pressed={isCustom}
          aria-expanded={customOpen}
          aria-haspopup="dialog"
          aria-label="Custom theme"
          title="Custom theme"
          onClick={() => {
            if (!isCustom) {
              onThemeChange('custom');
              setCustomOpen(true);
            } else {
              setCustomOpen((prev) => !prev);
            }
          }}
          className={`relative flex size-8 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-105 focus-visible:outline-none ${
            isCustom ? activeRing : ''
          }`}
        >
          <span
            aria-hidden="true"
            style={{
              backgroundImage: CONIC_WHEEL,
              maskImage: 'radial-gradient(circle, transparent 11.5px, black 12px)',
              WebkitMaskImage: 'radial-gradient(circle, transparent 11.5px, black 12px)',
            }}
            className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)]"
          />
          {isCustom && config.showBackground && (
            <span
              className="relative block size-[23px] rounded-full border border-black/15 dark:border-white/20"
              style={{ backgroundColor: config.background }}
            />
          )}
        </button>
      </div>
    </div>
  );
}
