import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Plus, RotateCcw } from 'lucide-react';
import {
  BADGE_FONT_FAMILY,
  buildBadgeSvg,
  PREFIX_FONT_SIZE,
  PREFIX_FONT_WEIGHT,
  PREFIX_SUGGESTIONS,
  PREFIX_TRACKING_EM,
  getTextColorHex,
  LABEL_FONT_SIZE,
  LABEL_FONT_WEIGHT,
  LABEL_TRACKING_EM,
  SINGLE_LINE_FONT_SIZE,
  SINGLE_LINE_FONT_WEIGHT,
  SINGLE_LINE_TRACKING_EM,
  type BadgeConfig,
} from '../lib/badge';

type EditingField = 'prefix' | 'label' | null;

interface BadgeCanvasEditorProps {
  config: BadgeConfig;
  zoom: number;
  textContext: CanvasRenderingContext2D | null;
  customLabel: boolean;
  defaultPrefix: string;
  defaultLabel: string;
  onPrefixChange: (prefix: string) => void;
  onLabelChange: (label: string) => void;
  onResetLabel: () => void;
}

export function BadgeCanvasEditor({
  config,
  zoom,
  textContext,
  customLabel,
  defaultPrefix,
  defaultLabel,
  onPrefixChange,
  onLabelChange,
  onResetLabel,
}: BadgeCanvasEditorProps) {
  const [editingField, setEditingField] = useState<EditingField>(null);
  const [badgeHovered, setBadgeHovered] = useState(false);

  const prefixInputRef = useRef<HTMLInputElement>(null);
  const labelInputRef = useRef<HTMLInputElement>(null);

  const rawId = useId();
  const previewPrefix = useMemo(() => `pv_${rawId.replace(/[^a-zA-Z0-9]/g, '')}`, [rawId]);

  const rendered = useMemo(() => {
    return buildBadgeSvg(config, {
      idPrefix: previewPrefix,
      responsive: true,
      editingField,
      textContext,
    });
  }, [config, previewPrefix, editingField, textContext]);

  useEffect(() => {
    if (editingField === 'prefix') {
      prefixInputRef.current?.focus();
      prefixInputRef.current?.select();
    } else if (editingField === 'label') {
      labelInputRef.current?.focus();
      labelInputRef.current?.select();
    }
  }, [editingField]);

  const { dims } = rendered;
  const scaledWidth = Math.round(rendered.width * zoom);
  const scaledHeight = Math.round(rendered.height * zoom);
  const textColor = getTextColorHex(config.textTone);
  const isLightText = config.textTone === 'light';

  const hasPrefix = config.prefix.trim().length > 0;
  const hasLabel = config.label.trim().length > 0;
  const isTwoLine = dims.isTwoLine;

  const hoverRingClass = isLightText
    ? 'hover:outline hover:outline-1 hover:outline-dashed hover:outline-white/45'
    : 'hover:outline hover:outline-1 hover:outline-dashed hover:outline-black/30';

  const activeRingClass = isLightText
    ? 'outline outline-1 outline-white/60'
    : 'outline outline-1 outline-black/40';

  const prefixOptions = useMemo(() => {
    const list: string[] = [...PREFIX_SUGGESTIONS];
    if (defaultPrefix && !list.includes(defaultPrefix)) {
      list.unshift(defaultPrefix);
    }
    return list;
  }, [defaultPrefix]);

  const textLeftPx = dims.textX * zoom;
  const textWidthPx = Math.max(24, (rendered.width - dims.textX - dims.padRight + 4) * zoom);

  return (
    <div
      className="relative inline-flex flex-col items-center py-9"
      onMouseEnter={() => setBadgeHovered(true)}
      onMouseLeave={() => setBadgeHovered(false)}
    >
      {/* Contextual Top Bar: Prefix presets OR +Prefix trigger */}
      <div className="pointer-events-none absolute top-0 left-1/2 flex -translate-x-1/2 items-center justify-center">
        {editingField === 'prefix' ? (
          <div
            onMouseDown={(event) => event.preventDefault()}
            className="pointer-events-auto flex items-center gap-0.5 rounded-md border border-neutral-200 bg-white p-0.5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
          >
            {prefixOptions.map((phrase) => {
              const active = config.prefix === phrase;
              return (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => onPrefixChange(phrase)}
                  className={`cursor-pointer rounded px-1.5 py-0.5 text-[11px] whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-neutral-200 font-medium text-black dark:bg-neutral-800 dark:text-white'
                      : 'text-neutral-500 hover:bg-neutral-100 hover:text-black dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white'
                  }`}
                >
                  {phrase}
                </button>
              );
            })}
            {hasPrefix && (
              <button
                type="button"
                onClick={() => {
                  onPrefixChange('');
                  setEditingField(null);
                }}
                className="cursor-pointer rounded px-1.5 py-0.5 text-[11px] text-neutral-400 hover:bg-neutral-100 hover:text-black dark:hover:bg-neutral-800 dark:hover:text-white"
              >
                None
              </button>
            )}
          </div>
        ) : !hasPrefix && hasLabel && badgeHovered ? (
          <button
            type="button"
            onClick={() => {
              onPrefixChange(defaultPrefix);
              setEditingField('prefix');
            }}
            className="pointer-events-auto inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-[11px] text-neutral-600 shadow-2xs transition-colors hover:text-black dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:text-white"
          >
            <Plus size={11} strokeWidth={2} />
            <span>Add prefix</span>
          </button>
        ) : null}
      </div>

      {/* Live Badge Surface */}
      <div
        className="relative select-none"
        style={{ width: scaledWidth, height: scaledHeight }}
      >
        <div
          className="pointer-events-none block h-full w-full"
          dangerouslySetInnerHTML={{ __html: rendered.svg }}
        />

        {/* Prefix Direct Hit / Edit Area */}
        {(isTwoLine || editingField === 'prefix' || (hasPrefix && !hasLabel)) &&
          (editingField === 'prefix' ? (
            <input
              ref={prefixInputRef}
              type="text"
              aria-label="Edit badge prefix"
              value={config.prefix}
              onChange={(event) => onPrefixChange(event.target.value)}
              onBlur={() => setEditingField(null)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === 'Escape') {
                  event.preventDefault();
                  setEditingField(null);
                } else if (event.key === 'Tab' && !event.shiftKey && hasLabel) {
                  event.preventDefault();
                  setEditingField('label');
                }
              }}
              placeholder={defaultPrefix}
              style={{
                left: textLeftPx - 2,
                top: (isTwoLine ? 6.2 : 9.5) * zoom,
                width: textWidthPx,
                height: (isTwoLine ? 11 : 21) * zoom,
                fontFamily: BADGE_FONT_FAMILY,
                fontSize: (isTwoLine ? PREFIX_FONT_SIZE : SINGLE_LINE_FONT_SIZE) * zoom,
                fontWeight: isTwoLine ? PREFIX_FONT_WEIGHT : SINGLE_LINE_FONT_WEIGHT,
                letterSpacing: `${isTwoLine ? PREFIX_TRACKING_EM : SINGLE_LINE_TRACKING_EM}em`,
                lineHeight: 1,
                color: textColor,
              }}
              className={`absolute rounded-xs bg-transparent px-0.5 focus:outline-none ${activeRingClass}`}
            />
          ) : (
            <button
              type="button"
              aria-label="Click to edit prefix text"
              title="Click to edit prefix"
              onClick={() => setEditingField('prefix')}
              style={{
                left: textLeftPx - 2,
                top: (isTwoLine ? 6.2 : 9.5) * zoom,
                width: textWidthPx,
                height: (isTwoLine ? 10.5 : 21) * zoom,
              }}
              className={`absolute cursor-text rounded-xs bg-transparent ${hoverRingClass}`}
            />
          ))}

        {/* Label Direct Hit / Edit Area */}
        {(hasLabel || editingField === 'label') &&
          (editingField === 'label' ? (
            <input
              ref={labelInputRef}
              type="text"
              aria-label="Edit badge label"
              value={config.label}
              onChange={(event) => onLabelChange(event.target.value)}
              onBlur={() => setEditingField(null)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === 'Escape') {
                  event.preventDefault();
                  setEditingField(null);
                } else if (event.key === 'Tab' && event.shiftKey && hasPrefix) {
                  event.preventDefault();
                  setEditingField('prefix');
                }
              }}
              placeholder={defaultLabel}
              style={{
                left: textLeftPx - 2,
                top: (isTwoLine ? 16.5 : 9.5) * zoom,
                width: textWidthPx,
                height: (isTwoLine ? 18.5 : 21) * zoom,
                fontFamily: BADGE_FONT_FAMILY,
                fontSize: (isTwoLine ? LABEL_FONT_SIZE : SINGLE_LINE_FONT_SIZE) * zoom,
                fontWeight: isTwoLine ? LABEL_FONT_WEIGHT : SINGLE_LINE_FONT_WEIGHT,
                letterSpacing: `${isTwoLine ? LABEL_TRACKING_EM : SINGLE_LINE_TRACKING_EM}em`,
                lineHeight: 1,
                color: textColor,
              }}
              className={`absolute rounded-xs bg-transparent px-0.5 focus:outline-none ${activeRingClass}`}
            />
          ) : (
            <button
              type="button"
              aria-label="Click to edit label text"
              title="Click to edit label"
              onClick={() => setEditingField('label')}
              style={{
                left: textLeftPx - 2,
                top: (isTwoLine ? 17 : 9.5) * zoom,
                width: textWidthPx,
                height: (isTwoLine ? 18 : 21) * zoom,
              }}
              className={`absolute cursor-text rounded-xs bg-transparent ${hoverRingClass}`}
            />
          ))}
      </div>

      {/* Contextual Bottom Bar: Reset custom label OR +Add text when icon-only */}
      <div className="pointer-events-none absolute bottom-0 left-1/2 flex -translate-x-1/2 items-center justify-center">
        {editingField === 'label' && customLabel ? (
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={onResetLabel}
            className="pointer-events-auto inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-[11px] whitespace-nowrap text-neutral-600 shadow-xs transition-colors hover:text-black dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:text-white"
          >
            <RotateCcw size={11} strokeWidth={2} />
            <span>Reset label</span>
          </button>
        ) : !hasLabel && !hasPrefix && !editingField && badgeHovered ? (
          <button
            type="button"
            onClick={() => {
              onResetLabel();
              setEditingField('label');
            }}
            className="pointer-events-auto inline-flex cursor-pointer items-center gap-1 rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-[11px] text-neutral-600 shadow-2xs transition-colors hover:text-black dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:text-white"
          >
            <Plus size={11} strokeWidth={2} />
            <span>Add text</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
