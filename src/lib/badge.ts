import {
  getIconData,
  getPlatform,
  PLATFORM_CATEGORIES,
  platforms as allPlatforms,
  resolvePlatformId,
  shapes,
  type IconShape,
  type IconVariant,
  type Platform,
  type PlatformCategory,
} from '@podlink/icons';

export type BadgeIconShape = IconShape | 'circle';
export type BadgeTextTone = 'light' | 'dark';
export type BadgeTheme = 'light' | 'dark' | 'charcoal' | 'custom';
export type RasterFormat = 'png' | 'webp';
export type ExportScale = 1 | 2 | 3 | 4;

export interface BadgeConfig {
  platformId: string;
  iconShape: BadgeIconShape;
  iconVariant: IconVariant;
  theme: BadgeTheme;
  showBackground: boolean;
  background: string;
  textTone: BadgeTextTone;
  showBorder: boolean;
  borderColor: string;
  prefix: string;
  label: string;
}

export interface BadgeThemeColors {
  showBackground: boolean;
  background: string;
  textTone: BadgeTextTone;
  showBorder: boolean;
  borderColor: string;
}

export const BADGE_THEME_PRESETS: Record<Exclude<BadgeTheme, 'custom'>, BadgeThemeColors> = {
  light: {
    showBackground: true,
    background: '#ffffff',
    textTone: 'dark',
    showBorder: true,
    borderColor: '#d4d4d4',
  },
  dark: {
    showBackground: true,
    background: '#000000',
    textTone: 'light',
    showBorder: true,
    borderColor: '#a6a6a6',
  },
  charcoal: {
    showBackground: true,
    background: '#171717',
    textTone: 'light',
    showBorder: true,
    borderColor: '#404040',
  },
};

export function applyBadgeTheme(config: BadgeConfig, theme: BadgeTheme): BadgeConfig {
  if (theme === 'custom') {
    return { ...config, theme: 'custom' };
  }
  return {
    ...config,
    theme,
    ...BADGE_THEME_PRESETS[theme],
  };
}

export const BADGE_HEIGHT = 40;
const ICON_SIZE = 25;
const ICON_Y = (BADGE_HEIGHT - ICON_SIZE) / 2;

// Apple's official 40px continuous squircle corner curves (top-left: top-edge -> left-edge)
type Point = readonly [number, number];
type CubicSegment = readonly [Point, Point, Point];

const APPLE_OUTER_SPAN = 9.535;
const APPLE_OUTER_TL: readonly CubicSegment[] = [
  [[9.168, 0], [8.806, 0], [8.44, 0.002]],
  [[8.134, 0.004], [7.83, 0.01], [7.521, 0.015]],
  [[6.855, 0.031], [6.182, 0.072], [5.517, 0.191]],
  [[4.848, 0.309], [4.226, 0.509], [3.616, 0.818]],
  [[3.018, 1.125], [2.471, 1.523], [1.998, 1.997]],
  [[1.519, 2.471], [1.123, 3.02], [0.819, 3.618]],
  [[0.508, 4.227], [0.311, 4.852], [0.194, 5.521]],
  [[0.074, 6.184], [0.032, 6.854], [0.015, 7.523]],
  [[0.006, 7.83], [0.005, 8.138], [0, 8.444]],
  [[0, 8.807], [0, 9.17], [0, APPLE_OUTER_SPAN]],
];

const APPLE_INNER_INSET = 0.875;
const APPLE_INNER_SPAN = 8.445;
const APPLE_INNER_TL: readonly CubicSegment[] = [
  [[8.144, 0.875], [7.844, 0.879], [7.543, 0.887]],
  [[7.023, 0.9], [6.341, 0.931], [5.667, 1.052]],
  [[5.069, 1.157], [4.528, 1.335], [4.014, 1.596]],
  [[3.496, 1.861], [3.026, 2.204], [2.612, 2.618]],
  [[2.203, 3.022], [1.863, 3.492], [1.597, 4.016]],
  [[1.337, 4.522], [1.16, 5.064], [1.056, 5.677]],
  [[0.934, 6.343], [0.903, 7.025], [0.89, 7.549]],
  [[0.884, 7.753], [0.875, 8.144], [APPLE_INNER_INSET, APPLE_INNER_SPAN]],
];

function formatCoord(n: number): string {
  return String(Number(n.toFixed(3)));
}

function buildContinuousSquirclePath(
  width: number,
  height: number,
  tlSegments: readonly CubicSegment[],
  span: number,
  inset: number,
): string {
  const f = formatCoord;
  const startPt: Point = [span, inset];
  const mapSegs = (segs: readonly CubicSegment[], tx: (x: number) => number, ty: (y: number) => number) =>
    segs
      .map(
        ([c1, c2, end]) =>
          `C${f(tx(c1[0]))} ${f(ty(c1[1]))} ${f(tx(c2[0]))} ${f(ty(c2[1]))} ${f(tx(end[0]))} ${f(ty(end[1]))}`,
      )
      .join('');

  // Reverse cubic Bezier chain so mirrored corners traverse continuously counter-clockwise
  const reverseSegs = (segs: readonly CubicSegment[], origin: Point): CubicSegment[] => {
    const out: CubicSegment[] = [];
    for (let i = segs.length - 1; i >= 0; i--) {
      const prevEnd = i === 0 ? origin : segs[i - 1][2];
      out.push([segs[i][1], segs[i][0], prevEnd]);
    }
    return out;
  };

  const rev = reverseSegs(tlSegments, startPt);

  const tl = mapSegs(tlSegments, (x) => x, (y) => y);
  const bl = mapSegs(rev, (x) => x, (y) => height - y);
  const br = mapSegs(tlSegments, (x) => width - x, (y) => height - y);
  const tr = mapSegs(rev, (x) => width - x, (y) => y);

  return [
    `M${f(width - span)} ${f(inset)}`,
    `H${f(span)}`,
    tl,
    `V${f(height - span)}`,
    bl,
    `H${f(width - span)}`,
    br,
    `V${f(span)}`,
    tr,
    'Z',
  ].join('');
}

// Typography specs matched to Apple's official 40px Podcasts badge
export const PREFIX_FONT_SIZE = 8.5;
export const PREFIX_FONT_WEIGHT = 500;
export const PREFIX_TRACKING_EM = 0.005;
export const PREFIX_BASELINE_Y = 14.75;

export const LABEL_FONT_SIZE = 17.5;
export const LABEL_FONT_WEIGHT = 500;
export const LABEL_TRACKING_EM = -0.02;
export const LABEL_BASELINE_Y = 31.2;

export const SINGLE_LINE_FONT_SIZE = 16;
export const SINGLE_LINE_FONT_WEIGHT = 500;
export const SINGLE_LINE_TRACKING_EM = -0.02;
export const SINGLE_LINE_BASELINE_Y = 25.6;

export const BADGE_FONT_FAMILY =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export const ACTIVE_PLATFORMS: Platform[] = allPlatforms
  .filter((p) => p.active)
  .sort((a, b) => a.name.localeCompare(b.name, undefined, { ignorePunctuation: true }));

export const CATEGORIES: ReadonlyArray<{ id: 'all' | PlatformCategory; label: string }> = [
  { id: 'all', label: 'All' },
  ...PLATFORM_CATEGORIES,
];

export const PREFIX_SUGGESTIONS = [
  'Listen on',
  'Subscribe on',
  'Follow on',
  'Watch on',
  'Support on',
] as const;

export const APPLE_GLYPH = '\uF8FF';

const APPLE_GLYPH_PATH =
  'M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76.5 0-103.7 40.8-165.9 40.8s-105.6-57-155.5-127C46.7 790.7 0 663 0 541.8c0-194.4 126.4-297.5 250.8-297.5 66.1 0 121.2 43.4 162.7 43.4 39.5 0 101.1-46 176.3-46 28.5 0 130.9 2.6 198.3 99.2zM554.1 159.4c31.1-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 135.5-71.3z';
const APPLE_GLYPH_VIEW_WIDTH = 814.1;
const APPLE_GLYPH_VIEW_HEIGHT = 1000;

interface DefaultPlatformText {
  prefix?: string;
  label?: string;
}

const DEFAULT_CATEGORY_PREFIXES: Record<PlatformCategory, string> = {
  podcasts: 'Listen on',
  music: 'Listen on',
  resources: 'Listen on',
  video: 'Watch on',
  social: 'Follow on',
  membership: 'Support on',
  support: 'Support on',
};

const DEFAULT_PLATFORM_TEXT: Partial<Record<string, DefaultPlatformText>> = {
  apple: { label: `${APPLE_GLYPH}Podcasts` },
  netflix: { prefix: 'Watch on' },
  rss: { prefix: 'Get the', label: 'RSS Feed' },
  rumble: { prefix: 'Watch on' },
  subscribebyemail: { prefix: 'Subscribe by', label: 'Email' },
  subscribeonandroid: { prefix: 'Subscribe on', label: 'Android' },
  youtube: { prefix: 'Watch on' },
};

export function getDefaultPlatformPrefix(
  platform: Pick<Platform, 'id' | 'categories'> | undefined,
): string {
  if (!platform) return 'Listen on';
  const override = DEFAULT_PLATFORM_TEXT[platform.id]?.prefix;
  if (override !== undefined) return override;
  const primaryCategory = platform.categories[0];
  return (primaryCategory && DEFAULT_CATEGORY_PREFIXES[primaryCategory]) || 'Listen on';
}

export function getDefaultPlatformLabel(
  platform: Pick<Platform, 'id' | 'name'> | undefined,
): string {
  if (!platform) return '';
  return DEFAULT_PLATFORM_TEXT[platform.id]?.label ?? platform.name;
}

export function getTextColorHex(tone: BadgeTextTone): '#ffffff' | '#000000' {
  return tone === 'dark' ? '#000000' : '#ffffff';
}

export const DEFAULT_BADGE_CONFIG: BadgeConfig = {
  platformId: 'apple',
  iconShape: 'superellipse',
  iconVariant: 'glass',
  theme: 'dark',
  ...BADGE_THEME_PRESETS.dark,
  prefix: 'Listen on',
  label: `${APPLE_GLYPH}Podcasts`,
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const CIRCLE_RIM_STROKES: ReadonlyArray<[number, number]> = [
  [3 / 1024, 0.352],
  [6.5 / 1024, 0.218],
  [10 / 1024, 0.208],
  [26 / 1024, 0.069],
];

const CIRCLE_TOP_STOPS: ReadonlyArray<[number, string, number]> = [
  [0, '#fff', 1],
  [0.087, '#fff', 0.958],
  [0.24, '#fff', 0.785],
  [0.765, '#fff', 0],
  [0.765, '#000', 0],
  [0.871, '#000', 0.088],
  [1, '#000', 0],
];

const CIRCLE_BOTTOM_STOPS: ReadonlyArray<[number, string, number]> = [
  [0, '#fff', 0.658],
  [0.24, '#fff', 0.549],
  [0.375, '#fff', 0.438],
  [0.742, '#fff', 0],
  [0.742, '#000', 0],
  [0.871, '#000', 0.095],
  [1, '#000', 0],
];

export function getIconShapePath(shape: BadgeIconShape, size: number): string {
  if (shape === 'circle') {
    const r = size / 2;
    return `M${r} 0A${r} ${r} 0 1 0 ${r} ${size}A${r} ${r} 0 1 0 ${r} 0Z`;
  }
  return shapes[shape].svgPath(size);
}

export function getIconSpecularRim(
  shape: BadgeIconShape,
  size: number,
  idPrefix: string,
): string | undefined {
  if (shape === 'circle') {
    const fmt = (n: number) => String(Number(n.toFixed(4))).replace(/^0\./, '.');
    const r = size / 2;
    const grad = (suffix: string, cy: number, stops: ReadonlyArray<[number, string, number]>) =>
      `<radialGradient id="${idPrefix}${suffix}" gradientUnits="userSpaceOnUse" cx="${fmt(r)}" cy="${fmt(cy)}" r="${fmt(0.76 * size)}">` +
      stops
        .map(
          ([offset, color, opacity]) =>
            `<stop offset="${fmt(offset)}"${color === '#fff' ? ' stop-color="#fff"' : ''} stop-opacity="${fmt(opacity)}"/>`,
        )
        .join('') +
      '</radialGradient>';
    const uses = CIRCLE_RIM_STROKES.map(
      ([w, op]) =>
        `<use href="#${idPrefix}o" stroke-width="${fmt(2 * w * size)}" stroke-opacity="${fmt(op)}"/>`,
    ).join('');
    return (
      `<defs><circle id="${idPrefix}o" cx="${fmt(r)}" cy="${fmt(r)}" r="${fmt(r)}"/>` +
      grad('t', 0, CIRCLE_TOP_STOPS) +
      grad('b', size, CIRCLE_BOTTOM_STOPS) +
      `</defs><g fill="none"><g stroke="url(#${idPrefix}t)">${uses}</g><g stroke="url(#${idPrefix}b)">${uses}</g></g>`
    );
  }
  return shapes[shape].specularRim?.(size, idPrefix);
}

export function getIconArtwork(platformId: string, shape: BadgeIconShape, variant: IconVariant) {
  const iconData = getIconData(platformId, variant);
  if (!iconData) return undefined;
  return (shape !== 'circle' ? iconData.shapeVariants?.[shape] : undefined) ?? iconData;
}

export function prefixSvgContent(markup: string, prefix: string): string {
  const rename = (id: string) => `${prefix}_${id}`;
  return markup
    .replace(
      /(\sid\s*=\s*)(["'])([^"']+)\2/g,
      (_, attr, quote, id) => `${attr}${quote}${rename(id)}${quote}`,
    )
    .replace(
      /(\s(?:xlink:)?href\s*=\s*)(["'])#([^"']+)\2/g,
      (_, attr, quote, id) => `${attr}${quote}#${rename(id)}${quote}`,
    )
    .replace(
      /(url\(\s*(?:["']|&quot;|&apos;)?#)([^)'"\s&]+)(?=(?:["']|&quot;|&apos;)?\s*\))/g,
      (_, start, id) => `${start}${rename(id)}`,
    );
}

let measureCanvas: HTMLCanvasElement | null = null;

export function getBadgeTextContext(): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null;
  measureCanvas ??= document.createElement('canvas');
  return measureCanvas.getContext('2d');
}

function measurePlainTextWidth(
  text: string,
  fontSize: number,
  fontWeight: number,
  letterSpacingEm: number,
  context: CanvasRenderingContext2D | null,
): number {
  if (!text) return 0;

  if (context) {
    context.font = `${fontWeight} ${fontSize}px ${BADGE_FONT_FAMILY}`;
    const baseWidth = context.measureText(text).width;
    const tracking = letterSpacingEm * fontSize * Math.max(0, text.length - 1);
    return Math.max(0, baseWidth + tracking);
  }

  // Deterministic SSR fallback before client hydration
  const avgFactor = fontWeight >= 600 ? 0.58 : 0.54;
  return text.length * fontSize * (avgFactor + letterSpacingEm);
}

interface TextLineStyle {
  fontSize: number;
  fontWeight: number;
  letterSpacingEm: number;
  fill: string;
  fillOpacity?: number;
}

interface InlineRun {
  kind: 'text' | 'apple';
  value: string;
  x: number;
  width: number;
}

function layoutInlineRuns(
  text: string,
  startX: number,
  fontSize: number,
  fontWeight: number,
  letterSpacingEm: number,
  context: CanvasRenderingContext2D | null,
): { runs: InlineRun[]; totalWidth: number } {
  const parts = text.split(APPLE_GLYPH);
  const runs: InlineRun[] = [];
  let cursor = startX;

  const glyphHeight = fontSize * 0.78;
  const glyphWidth = glyphHeight * (APPLE_GLYPH_VIEW_WIDTH / APPLE_GLYPH_VIEW_HEIGHT);

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part.length > 0) {
      const width = measurePlainTextWidth(part, fontSize, fontWeight, letterSpacingEm, context);
      runs.push({ kind: 'text', value: part, x: cursor, width });
      cursor += width;
    }

    if (i < parts.length - 1) {
      const prevChar = part.length > 0 ? part[part.length - 1] : '';
      const nextPart = parts[i + 1];
      const nextChar = nextPart.length > 0 ? nextPart[0] : '';

      if (prevChar && !/\s/.test(prevChar)) {
        cursor += fontSize * 0.08;
      }

      runs.push({ kind: 'apple', value: APPLE_GLYPH, x: cursor, width: glyphWidth });
      cursor += glyphWidth;

      if (nextChar && !/\s/.test(nextChar)) {
        cursor += fontSize * 0.1;
      }
    }
  }

  return { runs, totalWidth: cursor - startX };
}

function measureTextWidth(
  text: string,
  fontSize: number,
  fontWeight: number,
  letterSpacingEm: number,
  context: CanvasRenderingContext2D | null,
): number {
  if (!text) return 0;
  if (!text.includes(APPLE_GLYPH)) {
    return measurePlainTextWidth(text, fontSize, fontWeight, letterSpacingEm, context);
  }
  return layoutInlineRuns(text, 0, fontSize, fontWeight, letterSpacingEm, context).totalWidth;
}

function renderTextLine(
  context: CanvasRenderingContext2D | null,
  text: string,
  x: number,
  baselineY: number,
  style: TextLineStyle,
): string {
  const opacityAttr =
    style.fillOpacity !== undefined ? ` fill-opacity="${style.fillOpacity}"` : '';

  if (!text.includes(APPLE_GLYPH)) {
    return `<text x="${x}" y="${baselineY}" fill="${escapeXml(style.fill)}"${opacityAttr} font-family="${BADGE_FONT_FAMILY}" font-size="${style.fontSize}" font-weight="${style.fontWeight}" letter-spacing="${style.letterSpacingEm}em">${escapeXml(text)}</text>`;
  }

  const { runs } = layoutInlineRuns(
    text,
    x,
    style.fontSize,
    style.fontWeight,
    style.letterSpacingEm,
    context,
  );
  const glyphHeight = style.fontSize * 0.78;
  const glyphScale = glyphHeight / APPLE_GLYPH_VIEW_HEIGHT;
  const glyphY = baselineY + style.fontSize * 0.01 - glyphHeight;
  const round = (n: number) => Number(n.toFixed(3));
  const roundScale = (n: number) => Number(n.toFixed(5));

  return runs
    .map((run) => {
      if (run.kind === 'apple') {
        return `<path d="${APPLE_GLYPH_PATH}" transform="translate(${round(run.x)} ${round(glyphY)}) scale(${roundScale(glyphScale)})" fill="${escapeXml(style.fill)}"${opacityAttr}/>`;
      }
      const needsPreserve = /^\s|\s$/.test(run.value);
      const spaceAttr = needsPreserve ? ' xml:space="preserve"' : '';
      return `<text x="${round(run.x)}" y="${baselineY}" fill="${escapeXml(style.fill)}"${opacityAttr} font-family="${BADGE_FONT_FAMILY}" font-size="${style.fontSize}" font-weight="${style.fontWeight}" letter-spacing="${style.letterSpacingEm}em"${spaceAttr}>${escapeXml(run.value)}</text>`;
    })
    .join('');
}

export interface BadgeDimensions {
  width: number;
  height: number;
  iconX: number;
  iconY: number;
  textX: number;
  padRight: number;
  isTwoLine: boolean;
}

export interface BadgeDimensionOptions {
  editingField?: 'prefix' | 'label' | null;
  textContext?: CanvasRenderingContext2D | null;
}

export function getBadgeDimensions(
  config: BadgeConfig,
  options: BadgeDimensionOptions = {},
): BadgeDimensions {
  const { editingField = null, textContext = getBadgeTextContext() } = options;
  const prefix = config.prefix.trim();
  const label = config.label.trim();
  const hasPrefix = prefix.length > 0 || editingField === 'prefix';
  const hasLabel = label.length > 0 || editingField === 'label';
  const hasText = hasPrefix || hasLabel;
  const isTwoLine = hasPrefix && hasLabel;

  const iconX = 7.5;
  const gap = 6.5;
  const padRight = 8.5;

  if (!hasText) {
    return {
      width: BADGE_HEIGHT,
      height: BADGE_HEIGHT,
      iconX: (BADGE_HEIGHT - ICON_SIZE) / 2,
      iconY: ICON_Y,
      textX: BADGE_HEIGHT,
      padRight: 7.5,
      isTwoLine: false,
    };
  }

  let textWidth = 0;
  if (isTwoLine) {
    const prefixWidth = Math.max(
      editingField === 'prefix' ? 48 : 0,
      measureTextWidth(
        editingField === 'prefix' ? config.prefix : prefix,
        PREFIX_FONT_SIZE,
        PREFIX_FONT_WEIGHT,
        PREFIX_TRACKING_EM,
        textContext,
      ),
    );
    const labelWidth = Math.max(
      editingField === 'label' ? 68 : 0,
      measureTextWidth(
        editingField === 'label' ? config.label : label,
        LABEL_FONT_SIZE,
        LABEL_FONT_WEIGHT,
        LABEL_TRACKING_EM,
        textContext,
      ),
    );
    textWidth = Math.max(prefixWidth, labelWidth);
  } else {
    const activeText =
      editingField === 'label'
        ? config.label
        : editingField === 'prefix'
          ? config.prefix
          : hasLabel
            ? label
            : prefix;
    textWidth = Math.max(
      editingField ? 68 : 0,
      measureTextWidth(
        activeText,
        SINGLE_LINE_FONT_SIZE,
        SINGLE_LINE_FONT_WEIGHT,
        SINGLE_LINE_TRACKING_EM,
        textContext,
      ),
    );
  }

  const textX = iconX + ICON_SIZE + gap;
  // Add a 1px safety buffer so slight cross-OS font metric variance never clips
  const width = Math.ceil(textX + textWidth + padRight + 1);

  return {
    width,
    height: BADGE_HEIGHT,
    iconX,
    iconY: ICON_Y,
    textX,
    padRight,
    isTwoLine,
  };
}

export interface BuildBadgeSvgOptions extends BadgeDimensionOptions {
  idPrefix?: string;
  renderScale?: number;
  responsive?: boolean;
}

export function buildBadgeSvg(
  config: BadgeConfig,
  options: BuildBadgeSvgOptions = {},
): { svg: string; width: number; height: number; dims: BadgeDimensions } {
  const {
    idPrefix = 'pb',
    renderScale = 1,
    responsive = false,
    editingField = null,
    textContext = getBadgeTextContext(),
  } = options;
  const dims = getBadgeDimensions(config, { editingField, textContext });
  const { width, height, iconX, iconY, textX, isTwoLine } = dims;

  const platform = getPlatform(config.platformId);
  const artwork = getIconArtwork(config.platformId, config.iconShape, config.iconVariant);

  const prefix = config.prefix.trim();
  const label = config.label.trim();
  const hasPrefix = prefix.length > 0;
  const hasLabel = label.length > 0;

  const accessibleTitle = (
    [prefix, label].filter(Boolean).join(' ') ||
    platform?.name ||
    'Podcast badge'
  )
    .replaceAll(APPLE_GLYPH, 'Apple ')
    .replace(/\s+/g, ' ')
    .trim();

  const textColor = getTextColorHex(config.textTone);

  // Build icon markup faithfully mirroring @podlink/icons
  let iconSection = '';
  if (artwork) {
    const needsClip = config.iconShape !== 'square';
    const clipId = `${idPrefix}_clip`;
    const iconContentPrefix = `${idPrefix}_art`;
    const prefixedContent = prefixSvgContent(artwork.content, iconContentPrefix);
    const rootFillAttr = artwork.rootFill
      ? ` fill="${escapeXml(prefixSvgContent(artwork.rootFill, iconContentPrefix))}"`
      : '';
    const rimMarkup =
      config.iconVariant === 'glass'
        ? (getIconSpecularRim(config.iconShape, ICON_SIZE, `${idPrefix}_rim_`) ?? '')
        : '';

    const clipDefs = needsClip
      ? `<defs><clipPath id="${clipId}"><path d="${getIconShapePath(config.iconShape, ICON_SIZE)}"/></clipPath></defs>`
      : '';

    const innerSvg = `<svg viewBox="${escapeXml(artwork.viewBox)}" width="${ICON_SIZE}" height="${ICON_SIZE}"${rootFillAttr}>${prefixedContent}</svg>`;
    const clippedInner = needsClip
      ? `<g clip-path="url(#${clipId})">${innerSvg}${rimMarkup ? `<g>${rimMarkup}</g>` : ''}</g>`
      : `${innerSvg}${rimMarkup ? `<g>${rimMarkup}</g>` : ''}`;

    iconSection = `${clipDefs}<g transform="translate(${iconX} ${iconY})">${clippedInner}</g>`;
  }

  // Build text markup with explicit baselines and inline vector glyph support
  let textSection = '';
  if (isTwoLine) {
    const prefixSvg =
      editingField !== 'prefix' && hasPrefix
        ? renderTextLine(textContext, prefix, textX, PREFIX_BASELINE_Y, {
            fontSize: PREFIX_FONT_SIZE,
            fontWeight: PREFIX_FONT_WEIGHT,
            letterSpacingEm: PREFIX_TRACKING_EM,
            fill: textColor,
          })
        : '';
    const labelSvg =
      editingField !== 'label' && hasLabel
        ? renderTextLine(textContext, label, textX, LABEL_BASELINE_Y, {
            fontSize: LABEL_FONT_SIZE,
            fontWeight: LABEL_FONT_WEIGHT,
            letterSpacingEm: LABEL_TRACKING_EM,
            fill: textColor,
          })
        : '';
    textSection = `${prefixSvg}${labelSvg}`;
  } else if ((hasPrefix || hasLabel) && editingField === null) {
    const singleText = hasLabel ? label : prefix;
    textSection = renderTextLine(textContext, singleText, textX, SINGLE_LINE_BASELINE_Y, {
      fontSize: SINGLE_LINE_FONT_SIZE,
      fontWeight: SINGLE_LINE_FONT_WEIGHT,
      letterSpacingEm: SINGLE_LINE_TRACKING_EM,
      fill: textColor,
    });
  }

  let backgroundPaths = '';
  if (config.showBackground || config.showBorder) {
    const outerPath = buildContinuousSquirclePath(
      width,
      height,
      APPLE_OUTER_TL,
      APPLE_OUTER_SPAN,
      0,
    );
    if (config.showBorder) {
      const innerPath = buildContinuousSquirclePath(
        width,
        height,
        APPLE_INNER_TL,
        APPLE_INNER_SPAN,
        APPLE_INNER_INSET,
      );
      if (config.showBackground) {
        backgroundPaths = `<path d="${outerPath}" fill="${escapeXml(config.borderColor)}"/><path d="${innerPath}" fill="${escapeXml(config.background)}"/>`;
      } else {
        backgroundPaths = `<path d="${outerPath}${innerPath}" fill="${escapeXml(config.borderColor)}" fill-rule="evenodd"/>`;
      }
    } else {
      backgroundPaths = `<path d="${outerPath}" fill="${escapeXml(config.background)}"/>`;
    }
  }

  const widthAttr = responsive ? '100%' : String(Math.round(width * renderScale));
  const heightAttr = responsive ? '100%' : String(Math.round(height * renderScale));

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${widthAttr}" height="${heightAttr}" viewBox="0 0 ${width} ${height}" fill="none" role="img" aria-label="${escapeXml(accessibleTitle)}">`,
    backgroundPaths,
    iconSection,
    textSection,
    '</svg>',
  ].join('');

  return { svg, width, height, dims };
}

export function getBadgeFilename(
  config: BadgeConfig,
  ext: 'svg' | RasterFormat,
  scale?: ExportScale,
): string {
  const slug = (config.platformId || 'podcast')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  if (ext === 'svg') {
    return `${slug}-badge.svg`;
  }
  const suffix = scale && scale > 1 ? `@${scale}x` : '';
  return `${slug}-badge${suffix}.${ext}`;
}

export async function renderBadgeToRasterBlob(
  config: BadgeConfig,
  format: RasterFormat,
  scale: ExportScale = 2,
): Promise<Blob> {
  const { svg, width, height } = buildBadgeSvg(config, {
    idPrefix: 'exp',
    renderScale: scale,
  });

  const targetWidth = Math.round(width * scale);
  const targetHeight = Math.round(height * scale);

  const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = new Image();
    img.decoding = 'async';
    img.width = targetWidth;
    img.height = targetHeight;

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to render SVG image'));
      img.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context unavailable');
    }

    ctx.clearRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const mimeType = format === 'webp' ? 'image/webp' : 'image/png';
    const quality = format === 'webp' ? 0.96 : undefined;

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error(`Failed to encode ${format.toUpperCase()}`));
        },
        mimeType,
        quality,
      );
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadBadgeSvg(config: BadgeConfig): string {
  const { svg } = buildBadgeSvg(config, { idPrefix: 'badge' });
  const filename = getBadgeFilename(config, 'svg');
  downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), filename);
  return filename;
}

export async function downloadBadgeRaster(
  config: BadgeConfig,
  format: RasterFormat,
  scale: ExportScale = 2,
): Promise<string> {
  const blob = await renderBadgeToRasterBlob(config, format, scale);
  const filename = getBadgeFilename(config, format, scale);
  downloadBlob(blob, filename);
  return filename;
}

export async function copyBadgeSvg(config: BadgeConfig): Promise<void> {
  const { svg } = buildBadgeSvg(config, { idPrefix: 'badge' });
  await navigator.clipboard.writeText(svg);
}

export async function copyBadgePng(config: BadgeConfig, scale: ExportScale = 2): Promise<void> {
  if (typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) {
    throw new Error('Clipboard image copy is not supported in this browser');
  }
  const blob = await renderBadgeToRasterBlob(config, 'png', scale);
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
}

export function normalizeHex(input: string, fallback: string): string {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const [r, g, b] = cleaned.split('');
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned}`.toLowerCase();
  }
  return fallback;
}

export function isValidHex(input: string): boolean {
  const cleaned = input.trim().replace(/^#/, '');
  return /^[0-9a-fA-F]{3}$/.test(cleaned) || /^[0-9a-fA-F]{6}$/.test(cleaned);
}

const VALID_ICON_SHAPES = new Set<BadgeIconShape>(['superellipse', 'ios', 'circle', 'square']);
const VALID_ICON_VARIANTS = new Set<IconVariant>(['glass', 'flat']);
const VALID_THEMES = new Set<BadgeTheme>(['light', 'dark', 'charcoal', 'custom']);

function stripHash(hex: string): string {
  return hex.replace(/^#/, '').toLowerCase();
}

function hexLuminance(hex: string): number {
  const clean = stripHash(hex);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export function createDefaultConfigForPlatform(platformId?: string): BadgeConfig {
  if (!platformId) return { ...DEFAULT_BADGE_CONFIG };
  const resolvedId = resolvePlatformId(platformId);
  const platform = resolvedId ? getPlatform(resolvedId) : undefined;
  if (!platform || !platform.active) return { ...DEFAULT_BADGE_CONFIG };
  return {
    ...DEFAULT_BADGE_CONFIG,
    platformId: platform.id,
    prefix: getDefaultPlatformPrefix(platform),
    label: getDefaultPlatformLabel(platform),
  };
}

export function resolvePlatformFromPathname(pathname: string): string | undefined {
  const segment = pathname
    .replace(/^\/+|\/+$/g, '')
    .replace(/\.html$/i, '')
    .trim();
  if (!segment || segment.includes('/')) return undefined;
  const resolvedId = resolvePlatformId(decodeURIComponent(segment));
  const resolved = resolvedId ? getPlatform(resolvedId) : undefined;
  return resolved?.active ? resolved.id : undefined;
}

export function parseBadgeConfigFromLocation(
  pathname: string,
  search: string,
): {
  config: BadgeConfig;
  customPrefix: boolean;
  customLabel: boolean;
} {
  const params = new URLSearchParams(search);
  const config: BadgeConfig = { ...DEFAULT_BADGE_CONFIG };

  // Platform from /{platform} pathname
  const pathPlatformId = resolvePlatformFromPathname(pathname);
  if (pathPlatformId) {
    config.platformId = pathPlatformId;
  }

  const resolvedPlatform = getPlatform(config.platformId);
  const defaultPrefix = getDefaultPlatformPrefix(resolvedPlatform);
  const defaultLabel = getDefaultPlatformLabel(resolvedPlatform);

  // Label (explicit empty string allowed for icon-only badges)
  let customLabel = false;
  if (params.has('label')) {
    config.label = params.get('label') ?? '';
    customLabel = config.label !== defaultLabel;
  } else {
    config.label = defaultLabel;
  }

  // Prefix (explicit empty string allowed for single-line badges)
  let customPrefix = false;
  if (params.has('prefix')) {
    config.prefix = params.get('prefix') ?? '';
    customPrefix = config.prefix !== defaultPrefix;
  } else {
    config.prefix = defaultPrefix;
  }

  // Icon shape
  const rawIconShape = params.get('iconShape')?.trim().toLowerCase();
  if (rawIconShape && VALID_ICON_SHAPES.has(rawIconShape as BadgeIconShape)) {
    config.iconShape = rawIconShape as BadgeIconShape;
  }

  // Icon style / variant
  const rawIconStyle = params.get('iconStyle')?.trim().toLowerCase();
  if (rawIconStyle && VALID_ICON_VARIANTS.has(rawIconStyle as IconVariant)) {
    config.iconVariant = rawIconStyle as IconVariant;
  }

  // Theme preset (light | dark | charcoal | custom)
  const rawTheme = params.get('theme')?.trim().toLowerCase();
  if (rawTheme && VALID_THEMES.has(rawTheme as BadgeTheme)) {
    const theme = rawTheme as BadgeTheme;
    config.theme = theme;
    if (theme !== 'custom') {
      Object.assign(config, BADGE_THEME_PRESETS[theme]);
    }
  }

  let hasCustomColorOverride = false;

  // Background color (hex or "none"/"transparent"/"off")
  const rawBg = params.get('bg')?.trim().toLowerCase();
  if (rawBg === 'none' || rawBg === 'transparent' || rawBg === 'off' || rawBg === 'false') {
    config.showBackground = false;
    hasCustomColorOverride = true;
  } else if (rawBg && isValidHex(rawBg)) {
    config.background = normalizeHex(rawBg, DEFAULT_BADGE_CONFIG.background);
    config.showBackground = true;
    hasCustomColorOverride = true;
  }

  // Text tone ("light" | "dark", also gracefully accepts hex)
  const rawText = params.get('text')?.trim().toLowerCase();
  if (rawText === 'light' || rawText === 'dark') {
    config.textTone = rawText;
    hasCustomColorOverride = true;
  } else if (rawText && isValidHex(rawText)) {
    const normalized = normalizeHex(rawText, '#ffffff');
    config.textTone = hexLuminance(normalized) > 0.5 ? 'light' : 'dark';
    hasCustomColorOverride = true;
  }

  // Border color (hex or "none"/"off"/"false")
  const rawBorder = params.get('border')?.trim().toLowerCase();
  if (rawBorder === 'none' || rawBorder === 'off' || rawBorder === 'false') {
    config.showBorder = false;
    hasCustomColorOverride = true;
  } else if (rawBorder && isValidHex(rawBorder)) {
    config.borderColor = normalizeHex(rawBorder, DEFAULT_BADGE_CONFIG.borderColor);
    config.showBorder = true;
    hasCustomColorOverride = true;
  }

  if (hasCustomColorOverride) {
    config.theme = 'custom';
  }

  return { config, customPrefix, customLabel };
}

export function serializeBadgeConfigToSearch(config: BadgeConfig): string {
  const params = new URLSearchParams();
  const platform = getPlatform(config.platformId);
  const defaultPrefix = getDefaultPlatformPrefix(platform);
  const defaultLabel = getDefaultPlatformLabel(platform);

  if (config.prefix !== defaultPrefix) {
    params.set('prefix', config.prefix);
  }
  if (config.label !== defaultLabel) {
    params.set('label', config.label);
  }
  if (config.iconShape !== DEFAULT_BADGE_CONFIG.iconShape) {
    params.set('iconShape', config.iconShape);
  }
  if (config.iconVariant !== DEFAULT_BADGE_CONFIG.iconVariant) {
    params.set('iconStyle', config.iconVariant);
  }

  if (config.theme !== DEFAULT_BADGE_CONFIG.theme) {
    params.set('theme', config.theme);
  }

  if (config.theme === 'custom') {
    if (!config.showBackground) {
      params.set('bg', 'none');
    } else if (stripHash(config.background) !== stripHash(DEFAULT_BADGE_CONFIG.background)) {
      params.set('bg', stripHash(config.background));
    }

    if (config.textTone !== DEFAULT_BADGE_CONFIG.textTone) {
      params.set('text', config.textTone);
    }

    if (!config.showBorder) {
      params.set('border', 'none');
    } else if (stripHash(config.borderColor) !== stripHash(DEFAULT_BADGE_CONFIG.borderColor)) {
      params.set('border', stripHash(config.borderColor));
    }
  }

  const query = params.toString();
  return query ? `?${query}` : '';
}

export function serializeBadgeConfigToPath(
  config: BadgeConfig,
  currentPathname = '/',
): { pathname: string; search: string; path: string } {
  const search = serializeBadgeConfigToSearch(config);
  const keepExplicitApplePath =
    config.platformId === DEFAULT_BADGE_CONFIG.platformId &&
    resolvePlatformFromPathname(currentPathname) === DEFAULT_BADGE_CONFIG.platformId;
  const pathname =
    config.platformId === DEFAULT_BADGE_CONFIG.platformId && !keepExplicitApplePath
      ? '/'
      : `/${config.platformId}`;
  return { pathname, search, path: `${pathname}${search}` };
}
