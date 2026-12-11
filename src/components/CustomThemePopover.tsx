import { useEffect, useId, useRef, useState } from 'react';
import { normalizeHex, type BadgeTextTone } from '../lib/badge';
import { Switch } from './Switch';

interface HslColor {
  h: number;
  s: number;
  l: number;
}

function hexToHsl(hex: string): HslColor {
  const clean = normalizeHex(hex, '#000000').replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToHex(h: number, s: number, l: number): string {
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toByte = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

interface PillSliderProps {
  ariaLabel: string;
  value: number;
  min: number;
  max: number;
  background: string;
  thumbColor: string;
  onChange: (value: number) => void;
}

function PillSlider({
  ariaLabel,
  value,
  min,
  max,
  background,
  thumbColor,
  onChange,
}: PillSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 20) return;
    const inset = 10;
    const ratio = Math.max(0, Math.min(1, (clientX - (rect.left + inset)) / (rect.width - inset * 2)));
    onChange(Math.round(min + ratio * (max - min)));
  };

  const ratio = Math.max(0, Math.min(1, (value - min) / (max - min)));

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        updateFromClientX(event.clientX);
      }}
      onPointerMove={(event) => {
        if (event.buttons === 1) {
          updateFromClientX(event.clientX);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
          event.preventDefault();
          onChange(Math.min(max, value + Math.max(1, Math.round((max - min) / 36))));
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
          event.preventDefault();
          onChange(Math.max(min, value - Math.max(1, Math.round((max - min) / 36))));
        }
      }}
      style={{ background }}
      className="relative h-5 w-full cursor-pointer rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)] select-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)]"
    >
      <span
        style={{
          left: `calc(10px + (100% - 20px) * ${ratio})`,
          backgroundColor: thumbColor,
        }}
        className="pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_1px_4px_rgba(0,0,0,0.45)]"
      />
    </div>
  );
}

interface ColorSectionProps {
  label: string;
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  value: string;
  onChange: (hex: string) => void;
}

function PopoverColorSection({
  label,
  enabled,
  onEnabledChange,
  value,
  onChange,
}: ColorSectionProps) {
  const switchId = useId();
  const [rememberedHue, setRememberedHue] = useState(() => hexToHsl(value).h || 226);

  const hsl = hexToHsl(value);
  const activeHue = hsl.s > 0 ? hsl.h : rememberedHue;

  useEffect(() => {
    const nextHsl = hexToHsl(value);
    if (nextHsl.s > 0) {
      setRememberedHue(nextHsl.h);
    }
  }, [value]);

  const handleHueChange = (nextHue: number) => {
    setRememberedHue(nextHue);
    const nextSat = hsl.s < 15 ? 88 : hsl.s;
    const nextLight = hsl.l <= 8 || hsl.l >= 94 ? 52 : hsl.l;
    onChange(hslToHex(nextHue, nextSat, nextLight));
  };

  const handleLightnessChange = (nextLight: number) => {
    const nextSat = nextLight === 0 || nextLight === 100 ? 0 : hsl.s;
    onChange(hslToHex(activeHue, nextSat, nextLight));
  };

  const hueGradient =
    'linear-gradient(to right, hsl(0 90% 55%) 0%, hsl(60 90% 55%) 16.67%, hsl(120 90% 55%) 33.33%, hsl(180 90% 55%) 50%, hsl(240 90% 55%) 66.67%, hsl(300 90% 55%) 83.33%, hsl(360 90% 55%) 100%)';

  const midTone = hsl.s > 0 ? `hsl(${activeHue}, ${hsl.s}%, 50%)` : '#808080';
  const lightnessGradient = `linear-gradient(to right, #000000 0%, ${midTone} 50%, #ffffff 100%)`;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={switchId}
          className="cursor-pointer text-[13px] font-medium text-neutral-900 select-none dark:text-white/95"
        >
          {label}
        </label>
        <Switch id={switchId} checked={enabled} onCheckedChange={onEnabledChange} />
      </div>

      {enabled && (
        <div className="space-y-2">
          <PillSlider
            ariaLabel={`${label} hue`}
            value={activeHue}
            min={0}
            max={359}
            background={hueGradient}
            thumbColor={`hsl(${activeHue}, 90%, 55%)`}
            onChange={handleHueChange}
          />
          <PillSlider
            ariaLabel={`${label} brightness`}
            value={hsl.l}
            min={0}
            max={100}
            background={lightnessGradient}
            thumbColor={value}
            onChange={handleLightnessChange}
          />
        </div>
      )}
    </div>
  );
}

interface CustomThemePopoverProps {
  textTone: BadgeTextTone;
  showBackground: boolean;
  background: string;
  showBorder: boolean;
  borderColor: string;
  onTextToneChange: (tone: BadgeTextTone) => void;
  onShowBackgroundChange: (enabled: boolean) => void;
  onBackgroundChange: (hex: string) => void;
  onShowBorderChange: (enabled: boolean) => void;
  onBorderColorChange: (hex: string) => void;
}

export function CustomThemePopover({
  textTone,
  showBackground,
  background,
  showBorder,
  borderColor,
  onTextToneChange,
  onShowBackgroundChange,
  onBackgroundChange,
  onShowBorderChange,
  onBorderColorChange,
}: CustomThemePopoverProps) {
  return (
    <div
      role="dialog"
      aria-label="Custom theme"
      className="relative w-72 rounded-2xl border border-black/10 bg-white/82 p-4 shadow-[0_16px_40px_rgba(0,0,0,0.18)] backdrop-blur-2xl dark:border-white/15 dark:bg-neutral-800/82 dark:shadow-[0_18px_48px_rgba(0,0,0,0.55)]"
    >
      <div className="space-y-3.5">
        {/* Text Appearance (Apple Icon Composer radio style) */}
        <div className="flex items-center justify-between gap-3">
          <span className="text-[13px] font-medium text-neutral-900 dark:text-white/95">Text</span>
          <div role="radiogroup" aria-label="Text appearance" className="flex items-center gap-3.5">
            {(['light', 'dark'] as const).map((tone) => {
              const checked = textTone === tone;
              return (
                <button
                  key={tone}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  onClick={() => onTextToneChange(tone)}
                  className="flex cursor-pointer items-center gap-1.5 text-[13px] text-neutral-800 capitalize dark:text-white/90"
                >
                  <span
                    className={`flex size-4 items-center justify-center rounded-full transition-colors ${
                      checked
                        ? 'bg-[#0a84ff]'
                        : 'border border-black/20 bg-black/8 dark:border-white/20 dark:bg-white/15'
                    }`}
                  >
                    {checked && <span className="size-1.5 rounded-full bg-white" />}
                  </span>
                  <span>{tone}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="h-px bg-black/8 dark:bg-white/10" />

        <PopoverColorSection
          label="Background"
          enabled={showBackground}
          onEnabledChange={onShowBackgroundChange}
          value={background}
          onChange={onBackgroundChange}
        />

        <div className="h-px bg-black/8 dark:bg-white/10" />

        <PopoverColorSection
          label="Border"
          enabled={showBorder}
          onEnabledChange={onShowBorderChange}
          value={borderColor}
          onChange={onBorderColorChange}
        />
      </div>

      {/* Downward popover caret aligned over the rightmost 32px Custom circle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[7px] right-[10px] size-3 rotate-45 rounded-[2px] border-r border-b border-black/10 bg-white/82 backdrop-blur-2xl dark:border-white/15 dark:bg-neutral-800/82"
      />
    </div>
  );
}
