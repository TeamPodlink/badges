import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Minus, Plus, RotateCcw, VectorSquare } from 'lucide-react';
import { getPlatform, type IconVariant, type Platform } from '@podlink/icons';
import {
  applyBadgeTheme,
  copyBadgePng,
  copyBadgeSvg,
  createDefaultConfigForPlatform,
  DEFAULT_BADGE_CONFIG,
  downloadBadgeRaster,
  downloadBadgeSvg,
  getBadgeDimensions,
  getBadgeTextContext,
  getDefaultPlatformPrefix,
  getDefaultPlatformLabel,
  parseBadgeConfigFromLocation,
  serializeBadgeConfigToPath,
  type BadgeConfig,
  type ExportScale,
} from '../lib/badge';
import { ActionMenu, type ActionMenuItem } from './ActionMenu';
import { BadgeCanvasEditor } from './BadgeCanvasEditor';
import { IconGlyph } from './IconGlyph';
import { IconShapePicker } from './IconShapePicker';
import { PlatformPicker } from './PlatformPicker';
import { ThemePicker } from './ThemePicker';
import { ThemeToggle } from './ThemeToggle';

interface ToastState {
  message: string;
  detail?: string;
}

const DEFAULT_ZOOM = 4;
const MIN_ZOOM = 1;
const MAX_ZOOM = 6;
const ZOOM_STEP = 0.5;

function clampZoom(value: number): number {
  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(value * 100) / 100));
}

function formatZoomLabel(zoom: number): string {
  const rounded = Math.round(zoom * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}×`;
}

function LiquidGlassIcon() {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 18.0107 17.0223"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M11.5961 5.4481C12.7268 5.56804 13.3588 6.04928 13.3588 7.46123L13.3588 8.82854C13.3588 10.1959 12.9767 11.2675 12.2492 11.9868C11.6293 12.6067 10.6836 13.0218 9.47016 13.0798L9.07167 13.0798C8.42804 13.0964 8.35963 13.4896 8.50289 13.8753C8.57588 14.1207 8.3503 14.2452 8.14634 14.0875C7.8525 13.8583 7.38678 13.3474 7.38678 12.7273C7.38678 12.1899 7.75177 11.8233 8.42836 11.8233L9.09923 11.8233C10.0737 11.8233 10.8352 11.5473 11.3242 11.0618C11.8346 10.558 12.0939 9.81134 12.0939 8.82854L12.0939 7.07542C12.0939 6.38114 11.8963 6.0008 11.4814 5.81124C11.2692 5.72489 11.3058 5.40975 11.5961 5.4481ZM12.2509 1.43888C12.8557 2.02758 13.2112 2.86685 13.31 3.91407C12.8871 3.78058 12.4459 3.68858 11.9912 3.64226C11.881 3.11093 11.6575 2.68132 11.3259 2.35561C10.8369 1.87003 10.0754 1.59412 9.10091 1.59412L4.8494 1.59412C3.87487 1.59412 3.1117 1.87003 2.62444 2.35561C2.12231 2.85774 1.85468 3.60604 1.85468 4.58884L1.85468 8.82854C1.85468 9.81134 2.12231 10.558 2.62444 11.0618C3.09949 11.5352 3.83678 11.8093 4.77811 11.8207C4.87271 12.2609 5.01566 12.6824 5.20203 13.0798L4.8494 13.0798C3.4803 13.0798 2.40552 12.6929 1.69943 11.9868C0.978465 11.2658 0.598125 10.1959 0.598125 8.82854L0.598125 4.58884C0.598125 3.22143 0.980154 2.14987 1.69943 1.43888C2.40215 0.73616 3.4803 0.33757 4.8494 0.33757L9.10091 0.33757C10.4783 0.33757 11.5482 0.73616 12.2509 1.43888Z"
        fill="currentColor"
      />
      <path
        d="M11.2997 17.0223C15.0057 17.0223 18.0107 14.0256 18.0107 10.3178C18.0107 6.61347 15.0057 3.60676 11.2997 3.60676C7.6019 3.60676 4.60348 6.61347 4.60348 10.3178C4.60348 14.0256 7.6019 17.0223 11.2997 17.0223ZM11.2997 15.7343C8.28324 15.7343 5.89316 13.3442 5.89316 10.3178C5.89316 7.29481 8.28324 4.90472 11.2997 4.90472C14.3244 4.90472 16.7145 7.29481 16.7145 10.3178C16.7145 13.3442 14.3244 15.7343 11.2997 15.7343Z"
        fill="currentColor"
      />
    </svg>
  );
}

function GithubMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

const STYLE_OPTIONS: ReadonlyArray<{
  value: IconVariant;
  label: string;
  renderIcon: () => React.ReactNode;
}> = [
  {
    value: 'glass',
    label: 'Liquid Glass',
    renderIcon: () => <LiquidGlassIcon />,
  },
  {
    value: 'flat',
    label: 'Flat vector',
    renderIcon: () => <VectorSquare size={16} strokeWidth={1.8} />,
  },
];

interface BadgeStudioProps {
  initialPlatformId?: string;
}

export function BadgeStudio({ initialPlatformId }: BadgeStudioProps = {}) {
  const [config, setConfig] = useState<BadgeConfig>(() =>
    createDefaultConfigForPlatform(initialPlatformId),
  );
  const [customPrefix, setCustomPrefix] = useState(false);
  const [customLabel, setCustomLabel] = useState(false);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [isClient, setIsClient] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const stageRef = useRef<HTMLElement>(null);
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  useLayoutEffect(() => {
    if (window.location.search || window.location.pathname !== '/') {
      const parsed = parseBadgeConfigFromLocation(
        window.location.pathname,
        window.location.search,
      );
      setConfig(parsed.config);
      setCustomPrefix(parsed.customPrefix);
      setCustomLabel(parsed.customLabel);
    }

    setIsClient(true);

    const handlePopState = () => {
      const parsed = parseBadgeConfigFromLocation(
        window.location.pathname,
        window.location.search,
      );
      setConfig(parsed.config);
      setCustomPrefix(parsed.customPrefix);
      setCustomLabel(parsed.customLabel);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (!isClient) return;
    const { pathname, search, path } = serializeBadgeConfigToPath(
      config,
      window.location.pathname,
    );
    if (window.location.pathname !== pathname || window.location.search !== search) {
      window.history.replaceState(null, '', `${path}${window.location.hash}`);
    }
    const activePlatform = getPlatform(config.platformId);
    document.title =
      pathname === '/' || !activePlatform
        ? 'Podlink Badges'
        : `${activePlatform.name} · Podlink Badges`;
  }, [config, isClient]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const stepZoom = useCallback((direction: 1 | -1) => {
    setZoom((prev) => {
      const snapped =
        direction > 0
          ? Math.floor(prev / ZOOM_STEP + 0.001) * ZOOM_STEP + ZOOM_STEP
          : Math.ceil(prev / ZOOM_STEP - 0.001) * ZOOM_STEP - ZOOM_STEP;
      return clampZoom(snapped);
    });
  }, []);

  const toggleResetZoom = useCallback(() => {
    setZoom((prev) => (Math.abs(prev - DEFAULT_ZOOM) < 0.05 ? 1 : DEFAULT_ZOOM));
  }, []);

  // Trackpad pinch (ctrl+wheel), Ctrl/Cmd+scroll wheel, Safari gesture, and touch pinch-to-zoom
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const isInsideOverlay = (target: EventTarget | null) =>
      target instanceof Element &&
      Boolean(target.closest('[role="dialog"], [role="menu"], [role="listbox"]'));

    const handleWheel = (event: WheelEvent) => {
      if ((!event.ctrlKey && !event.metaKey) || isInsideOverlay(event.target)) return;
      event.preventDefault();
      const clampedDelta = Math.max(-60, Math.min(60, event.deltaY));
      setZoom((prev) => clampZoom(prev * Math.exp(-clampedDelta * 0.007)));
    };

    // Safari native trackpad gesture events
    let gestureBaseZoom = zoomRef.current;
    const handleGestureStart = (event: Event) => {
      if (isInsideOverlay(event.target)) return;
      event.preventDefault();
      gestureBaseZoom = zoomRef.current;
    };
    const handleGestureChange = (event: Event) => {
      if (isInsideOverlay(event.target)) return;
      event.preventDefault();
      const scale = (event as Event & { scale?: number }).scale;
      if (typeof scale === 'number' && Number.isFinite(scale)) {
        setZoom(clampZoom(gestureBaseZoom * scale));
      }
    };

    // Two-finger touchscreen pinch
    let pinchStartDist = 0;
    let pinchStartZoom = zoomRef.current;
    const touchDistance = (touches: TouchList) => {
      const dx = touches[0].clientX - touches[1].clientX;
      const dy = touches[0].clientY - touches[1].clientY;
      return Math.hypot(dx, dy);
    };
    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length === 2 && !isInsideOverlay(event.target)) {
        pinchStartDist = touchDistance(event.touches);
        pinchStartZoom = zoomRef.current;
      }
    };
    const handleTouchMove = (event: TouchEvent) => {
      if (event.touches.length === 2 && pinchStartDist > 0 && !isInsideOverlay(event.target)) {
        event.preventDefault();
        const dist = touchDistance(event.touches);
        setZoom(clampZoom(pinchStartZoom * (dist / pinchStartDist)));
      }
    };
    const handleTouchEnd = (event: TouchEvent) => {
      if (event.touches.length < 2) {
        pinchStartDist = 0;
      }
    };

    stage.addEventListener('wheel', handleWheel, { passive: false });
    stage.addEventListener('gesturestart', handleGestureStart, { passive: false });
    stage.addEventListener('gesturechange', handleGestureChange, { passive: false });
    stage.addEventListener('touchstart', handleTouchStart, { passive: true });
    stage.addEventListener('touchmove', handleTouchMove, { passive: false });
    stage.addEventListener('touchend', handleTouchEnd, { passive: true });
    stage.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      stage.removeEventListener('wheel', handleWheel);
      stage.removeEventListener('gesturestart', handleGestureStart);
      stage.removeEventListener('gesturechange', handleGestureChange);
      stage.removeEventListener('touchstart', handleTouchStart);
      stage.removeEventListener('touchmove', handleTouchMove);
      stage.removeEventListener('touchend', handleTouchEnd);
      stage.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, []);

  // Keyboard zoom shortcuts (+, -, 0, and Cmd/Ctrl + +, -, 0)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const inEditable =
        target &&
        (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      const hasModifier = event.metaKey || event.ctrlKey;

      if (inEditable && !hasModifier) return;

      if (event.key === '=' || event.key === '+') {
        if (hasModifier || !inEditable) {
          event.preventDefault();
          stepZoom(1);
        }
      } else if (event.key === '-' || event.key === '_') {
        if (hasModifier || !inEditable) {
          event.preventDefault();
          stepZoom(-1);
        }
      } else if (event.key === '0') {
        if (hasModifier || !inEditable) {
          event.preventDefault();
          setZoom(DEFAULT_ZOOM);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [stepZoom]);

  const showToast = useCallback((message: string, detail?: string) => {
    setToast({ message, detail });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  const platform = useMemo(() => getPlatform(config.platformId), [config.platformId]);
  const defaultPrefix = useMemo(() => getDefaultPlatformPrefix(platform), [platform]);
  const defaultLabel = useMemo(() => getDefaultPlatformLabel(platform), [platform]);

  // Match the prerendered SVG until hydration finishes, then measure with the browser font.
  const textContext = isClient ? getBadgeTextContext() : null;
  const badgeDims = useMemo(
    () => getBadgeDimensions(config, { textContext }),
    [config, textContext],
  );

  const isModified = useMemo(
    () =>
      config.platformId !== DEFAULT_BADGE_CONFIG.platformId ||
      config.iconShape !== DEFAULT_BADGE_CONFIG.iconShape ||
      config.iconVariant !== DEFAULT_BADGE_CONFIG.iconVariant ||
      config.theme !== DEFAULT_BADGE_CONFIG.theme ||
      config.showBackground !== DEFAULT_BADGE_CONFIG.showBackground ||
      config.background !== DEFAULT_BADGE_CONFIG.background ||
      config.textTone !== DEFAULT_BADGE_CONFIG.textTone ||
      config.showBorder !== DEFAULT_BADGE_CONFIG.showBorder ||
      config.borderColor !== DEFAULT_BADGE_CONFIG.borderColor ||
      config.prefix !== DEFAULT_BADGE_CONFIG.prefix ||
      config.label !== DEFAULT_BADGE_CONFIG.label,
    [config],
  );

  const handlePlatformChange = (nextPlatform: Platform) => {
    setConfig((prev) => ({
      ...prev,
      platformId: nextPlatform.id,
      prefix: customPrefix ? prev.prefix : getDefaultPlatformPrefix(nextPlatform),
      label: customLabel ? prev.label : getDefaultPlatformLabel(nextPlatform),
    }));
  };

  const handlePrefixChange = (nextPrefix: string) => {
    setCustomPrefix(nextPrefix !== defaultPrefix);
    setConfig((prev) => ({ ...prev, prefix: nextPrefix }));
  };

  const handleLabelChange = (nextLabel: string) => {
    setCustomLabel(nextLabel !== defaultLabel);
    setConfig((prev) => ({ ...prev, label: nextLabel }));
  };

  const handleResetLabel = () => {
    setCustomLabel(false);
    setConfig((prev) => ({ ...prev, label: defaultLabel || prev.label }));
  };

  const handleResetAll = () => {
    setConfig(DEFAULT_BADGE_CONFIG);
    setCustomPrefix(false);
    setCustomLabel(false);
    if (typeof window !== 'undefined' && (window.location.pathname !== '/' || window.location.search)) {
      window.history.replaceState(null, '', '/');
    }
  };

  const copyItems: ActionMenuItem[] = useMemo(
    () => [
      {
        id: 'copy-svg',
        label: 'Copy SVG',
        hint: 'vector',
        onSelect: async () => {
          try {
            await copyBadgeSvg(config);
            showToast('Copied to clipboard', 'SVG markup');
          } catch {
            showToast('Clipboard copy failed');
          }
        },
      },
      {
        id: 'copy-png-2x',
        label: 'Copy PNG',
        hint: `${badgeDims.width * 2}×${badgeDims.height * 2}`,
        onSelect: async () => {
          try {
            await copyBadgePng(config, 2);
            showToast('Copied to clipboard', `PNG ${badgeDims.width * 2}×${badgeDims.height * 2}`);
          } catch {
            showToast('Image copy not supported in this browser');
          }
        },
      },
      {
        id: 'copy-link',
        label: 'Copy link',
        hint: 'URL',
        dividerBefore: true,
        onSelect: async () => {
          try {
            const { path } = serializeBadgeConfigToPath(config, window.location.pathname);
            const url = `${window.location.origin}${path}`;
            await navigator.clipboard.writeText(url);
            showToast('Copied to clipboard', 'Shareable badge URL');
          } catch {
            showToast('Clipboard copy failed');
          }
        },
      },
    ],
    [config, badgeDims.width, badgeDims.height, showToast],
  );

  const downloadItems: ActionMenuItem[] = useMemo(() => {
    const scales: ExportScale[] = [1, 2, 3, 4];
    return [
      {
        id: 'dl-svg',
        label: 'SVG',
        hint: 'vector',
        onSelect: () => {
          const filename = downloadBadgeSvg(config);
          showToast('Downloaded', filename);
        },
      },
      ...scales.map((scale, index) => ({
        id: `dl-png-${scale}`,
        label: `PNG · ${scale}×`,
        hint: `${badgeDims.width * scale}×${badgeDims.height * scale}`,
        dividerBefore: index === 0,
        onSelect: async () => {
          try {
            const filename = await downloadBadgeRaster(config, 'png', scale);
            showToast('Downloaded', filename);
          } catch {
            showToast('PNG export failed');
          }
        },
      })),
      {
        id: 'dl-webp-2',
        label: 'WebP · 2×',
        hint: `${badgeDims.width * 2}×${badgeDims.height * 2}`,
        dividerBefore: true,
        onSelect: async () => {
          try {
            const filename = await downloadBadgeRaster(config, 'webp', 2);
            showToast('Downloaded', filename);
          } catch {
            showToast('WebP export failed');
          }
        },
      },
    ];
  }, [config, badgeDims.width, badgeDims.height, showToast]);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top App Header matching icons.podlink.com */}
      <header className="sticky top-0 z-40 w-full bg-neutral-100 px-3 py-3 md:px-4 md:py-4 dark:bg-neutral-950">
        <nav className="flex w-full items-center justify-between">
          <a href="/" className="flex items-center gap-2">
            <IconGlyph platform="podlink" size={28} decorative />
            <h1 className="text-xl font-medium tracking-tight">Podlink Badges</h1>
          </a>

          <div className="flex h-5 items-center gap-2">
            <ThemeToggle />
            <div className="hidden h-5 w-px bg-neutral-300 sm:block dark:bg-neutral-800" />
            <a
              href="https://icons.podlink.com"
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1 rounded-md px-2 py-1.5 text-sm text-neutral-600 transition-colors hover:bg-neutral-200 hover:text-black sm:flex dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              <span>Icons</span>
            </a>
            <a
              href="https://github.com/TeamPodlink/badges"
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-neutral-600 transition-colors hover:bg-neutral-200 hover:text-black sm:flex dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              <GithubMark size={16} />
              <span className="font-mono text-sm tracking-tight">GitHub</span>
            </a>
          </div>
        </nav>
      </header>

      {/* Full-Bleed Grid Canvas Studio */}
      <main className="flex flex-1 px-3 pb-3 md:px-4 md:pb-4">
        <section
          ref={stageRef}
          className="backdrop-checkerboard relative flex min-h-[calc(100vh-5.25rem)] flex-1 items-center justify-center rounded-md border border-neutral-200 shadow-xs dark:border-neutral-800"
        >
          {/* Top-Left: Platform Picker (32px inset) */}
          <div className="absolute top-8 left-8 z-30 w-52 sm:w-56">
            <PlatformPicker
              value={config.platformId}
              iconShape={config.iconShape}
              iconVariant={config.iconVariant}
              onChange={handlePlatformChange}
            />
          </div>

          {/* Top-Center: Minimal Zoom Controls for non-trackpad use (32px inset) */}
          <div className="absolute top-8 left-1/2 z-30 hidden -translate-x-1/2 md:block">
            <div
              role="group"
              aria-label="Canvas zoom"
              className="inline-flex h-9 items-center rounded-md border border-neutral-200 bg-white/90 px-1 shadow-2xs backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-900/90"
            >
              <button
                type="button"
                aria-label="Zoom out"
                title="Zoom out (-)"
                disabled={zoom <= MIN_ZOOM}
                onClick={() => stepZoom(-1)}
                className="flex size-7 cursor-pointer items-center justify-center rounded text-neutral-600 transition-colors hover:bg-neutral-200/70 hover:text-black disabled:cursor-not-allowed disabled:opacity-35 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
              >
                <Minus size={14} strokeWidth={1.8} />
              </button>
              <button
                type="button"
                aria-label={`Zoom ${formatZoomLabel(zoom)}, click to toggle 1× / 4×`}
                title="Click to toggle 1× / 4× (0 to reset)"
                onClick={toggleResetZoom}
                className="min-w-[2.75rem] cursor-pointer rounded px-1.5 py-0.5 font-mono text-xs text-neutral-700 transition-colors hover:bg-neutral-200/70 hover:text-black dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
              >
                {formatZoomLabel(zoom)}
              </button>
              <button
                type="button"
                aria-label="Zoom in"
                title="Zoom in (+)"
                disabled={zoom >= MAX_ZOOM}
                onClick={() => stepZoom(1)}
                className="flex size-7 cursor-pointer items-center justify-center rounded text-neutral-600 transition-colors hover:bg-neutral-200/70 hover:text-black disabled:cursor-not-allowed disabled:opacity-35 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
              >
                <Plus size={14} strokeWidth={1.8} />
              </button>
            </div>
          </div>

          {/* Top-Right: Reset, Copy, Download (32px inset) */}
          <div className="absolute top-8 right-8 z-30 flex items-center gap-1.5">
            {isModified && (
              <button
                type="button"
                onClick={handleResetAll}
                title="Reset badge"
                aria-label="Reset badge"
                className="flex size-9 cursor-pointer items-center justify-center rounded-md border border-neutral-200 bg-white/90 text-neutral-600 shadow-2xs backdrop-blur-md transition-colors hover:border-neutral-300 hover:bg-white hover:text-black dark:border-neutral-800 dark:bg-neutral-900/90 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:bg-neutral-900 dark:hover:text-white"
              >
                <RotateCcw size={15} strokeWidth={1.8} />
              </button>
            )}
            <ActionMenu label="Copy" items={copyItems} />
            <ActionMenu label="Download" items={downloadItems} emphasized />
          </div>

          {/* Center: Directly Editable Badge */}
          <div className="flex max-w-full items-center justify-center overflow-x-auto px-8 py-24">
            <BadgeCanvasEditor
              config={config}
              zoom={zoom}
              textContext={textContext}
              customLabel={customLabel}
              defaultPrefix={defaultPrefix}
              defaultLabel={defaultLabel}
              onPrefixChange={handlePrefixChange}
              onLabelChange={handleLabelChange}
              onResetLabel={handleResetLabel}
            />
          </div>

          {/* Bottom-Left: Four 32x32 Icon Shape Options, 16px apart, 32px inset */}
          <div className="absolute bottom-8 left-8 z-30">
            <IconShapePicker
              value={config.iconShape}
              onChange={(iconShape) => setConfig((prev) => ({ ...prev, iconShape }))}
            />
          </div>

          {/* Bottom-Center: 38px Tall Style Picker with 16x16 Icons, 32px inset */}
          <div className="absolute bottom-8 left-1/2 z-30 -translate-x-1/2">
            <div
              role="group"
              aria-label="Icon style"
              className="inline-flex h-[38px] items-center rounded-lg border border-neutral-200 bg-white/90 p-1 shadow-xs backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-900/90"
            >
              {STYLE_OPTIONS.map((option) => {
                const active = config.iconVariant === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    aria-label={option.label}
                    title={option.label}
                    onClick={() =>
                      setConfig((prev) => ({ ...prev, iconVariant: option.value }))
                    }
                    className={`flex h-full w-10 cursor-pointer items-center justify-center rounded-md transition-colors ${
                      active
                        ? 'bg-neutral-200 text-black dark:bg-neutral-800 dark:text-white'
                        : 'text-neutral-500 hover:text-black dark:text-neutral-400 dark:hover:text-white'
                    }`}
                  >
                    {option.renderIcon()}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom-Right: Four 32x32 Theme Circles + Apple-style Custom Popover, 32px inset */}
          <div className="absolute right-8 bottom-8 z-30">
            <ThemePicker
              config={config}
              onThemeChange={(theme) => setConfig((prev) => applyBadgeTheme(prev, theme))}
              onTextToneChange={(textTone) => setConfig((prev) => ({ ...prev, textTone }))}
              onShowBackgroundChange={(showBackground) =>
                setConfig((prev) => ({ ...prev, showBackground }))
              }
              onBackgroundChange={(background) => setConfig((prev) => ({ ...prev, background }))}
              onShowBorderChange={(showBorder) => setConfig((prev) => ({ ...prev, showBorder }))}
              onBorderColorChange={(borderColor) =>
                setConfig((prev) => ({ ...prev, borderColor }))
              }
            />
          </div>
        </section>
      </main>

      {/* Quiet Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-md border border-neutral-200 bg-white/95 px-3.5 py-2 text-center text-sm shadow-md backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-900/95"
        >
          <p className="font-medium text-black dark:text-white">{toast.message}</p>
          {toast.detail && (
            <p className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
              {toast.detail}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
