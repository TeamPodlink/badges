# Podlink Badges

A minimal browser studio for creating and downloading podcast platform badges in vector (SVG) and raster (PNG, WebP) formats.

Podcast icon artwork and platform metadata now live in [`@podlink/icons`](https://www.npmjs.com/package/@podlink/icons) ([icons.podlink.com](https://icons.podlink.com) · [TeamPodlink/icons](https://github.com/TeamPodlink/icons)), which supplants this repository as the source of truth for raw icons.

> [!IMPORTANT]
> All trademarks are the property of their respective owners. Badges generated with this tool are provided for educational and promotional use only; please check each platform's brand guidelines before shipping its mark.

## Live Site

[https://badges.podlink.com](https://badges.podlink.com)

## Features

- **119 active platforms** powered by `@podlink/icons`, searchable by name, ID, or alias.
- **Direct on-canvas text editing**: Click the prefix or label directly on the badge to edit (supports single-line, icon-only, and cross-platform vector `` glyph rendering for Apple Podcasts).
- **Apple-matched badge geometry**: Continuous squircle corners, `0.875` border outline, and optical spacing/typography modeled on Apple's 40px Podcasts badge.
- **Icon shapes & styles**: `Superellipse`, `iOS`, `Circle`, and `Square` icon silhouettes in `Liquid Glass` or `Flat` vector style.
- **Themes**: `Light`, `Dark`, `Charcoal`, or `Custom` (Light/Dark text with progressive switches and Hue/Brightness sliders for background and border).
- **Canvas zoom**: Trackpad and touch pinch-to-zoom, `Ctrl`/`Cmd` + scroll wheel, keyboard shortcuts, and on-canvas zoom controls (`1×`–`6×`).
- **Vector & raster exports**: Download **SVG**, **PNG** (`1×`, `2×`, `3×`, `4×`), or **WebP** (`2×`), or copy SVG markup, PNG image, or a shareable URL directly to your clipboard.

## URLs & Parameters

Every active platform is pre-rendered at `/{platform}` (with alias resolution via `404.html`). Options stay synced with query parameters so any badge configuration can be shared or bookmarked:

- `https://badges.podlink.com/spotify?theme=light`
- `https://badges.podlink.com/overcast?iconShape=circle&iconStyle=flat&theme=custom&bg=fc7e0f&border=none`

| Parameter | Values | Default |
| --- | --- | --- |
| `/{platform}` | `@podlink/icons` platform ID or alias in pathname | `apple` (`/`) |
| `prefix` | Prefix text, or empty (`prefix=`) for a single-line badge | Platform/category default (e.g. `Listen on`, `Watch on`, `Follow on`, `Support on`) |
| `label` | Main label text, or empty (`label=`) for icon-only | Platform default (e.g. `Podcasts`, `RSS Feed`) |
| `iconShape` | `superellipse` \| `ios` \| `circle` \| `square` | `superellipse` |
| `iconStyle` | `glass` \| `flat` | `glass` |
| `theme` | `light` \| `dark` \| `charcoal` \| `custom` | `dark` |
| `text` | `light` \| `dark` (activates `custom` theme) | `light` |
| `bg` | 3- or 6-digit hex (with or without `#`), or `none` | `000000` |
| `border` | 3- or 6-digit hex (with or without `#`), or `none` | `a6a6a6` |

### Legacy SVG embeds

Existing embeds such as `/badges/spotify-dark.svg`, `/badges/spotify-light.svg`, and `/icons/spotify.svg` use the original artwork from commit `4fb93f5`. Keep the files in `public/badges/` and `public/icons/` unchanged, including retired platforms. The editor continues to use `@podlink/icons` for new exports.

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl+L` | Toggle light/dark UI theme |
| `+` / `-` (or `Cmd`/`Ctrl` + `+`/`-`) | Zoom canvas in / out |
| `0` (or `Cmd`/`Ctrl` + `0`) | Reset canvas zoom to `4×` |
| `Enter` / `Esc` / `Tab` | Commit or move between inline badge text fields |

## Development

Built with Astro, React, Tailwind CSS v4, and `@podlink/icons`.

```sh
pnpm install
pnpm dev
```

```sh
pnpm type-check
pnpm build
node --test tests/legacy-assets.test.mjs
```

## Deployment

Hosted on Cloudflare Pages (`wrangler.toml` sets `pages_build_output_dir = "dist"`):

- **Build command**: `pnpm build`
- **Build output directory**: `dist`
- **Node version**: `22` (via `.node-version`)

