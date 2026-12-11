import { useId } from 'react';
import { getPlatform, type IconVariant } from '@podlink/icons';
import {
  getIconArtwork,
  getIconShapePath,
  getIconSpecularRim,
  prefixSvgContent,
  type BadgeIconShape,
} from '../lib/badge';

interface IconGlyphProps {
  platform: string;
  shape?: BadgeIconShape;
  variant?: IconVariant;
  size?: number;
  decorative?: boolean;
  className?: string;
}

export function IconGlyph({
  platform,
  shape = 'superellipse',
  variant = 'glass',
  size = 24,
  decorative = false,
  className,
}: IconGlyphProps) {
  const rawId = useId();
  const idPrefix = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const artwork = getIconArtwork(platform, shape, variant);
  if (!artwork) return null;

  const needsClip = shape !== 'square';
  const clipId = `${idPrefix}_clip`;
  const rimMarkup =
    variant === 'glass' ? getIconSpecularRim(shape, size, `${idPrefix}_rim_`) : undefined;

  const label = decorative ? undefined : `${getPlatform(platform)?.name ?? platform} icon`;
  const rootFill = artwork.rootFill
    ? prefixSvgContent(artwork.rootFill, `${idPrefix}_art`)
    : undefined;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role={decorative ? 'presentation' : 'img'}
      aria-label={label}
      aria-hidden={decorative ? true : undefined}
      className={className}
    >
      {needsClip && (
        <defs>
          <clipPath id={clipId}>
            <path d={getIconShapePath(shape, size)} />
          </clipPath>
        </defs>
      )}
      <g clipPath={needsClip ? `url(#${clipId})` : undefined}>
        <svg
          viewBox={artwork.viewBox}
          width={size}
          height={size}
          fill={rootFill}
          dangerouslySetInnerHTML={{
            __html: prefixSvgContent(artwork.content, `${idPrefix}_art`),
          }}
        />
        {rimMarkup && <g dangerouslySetInnerHTML={{ __html: rimMarkup }} />}
      </g>
    </svg>
  );
}
