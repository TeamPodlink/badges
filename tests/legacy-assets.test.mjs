import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

// Published filenames from 4fb93f5 include retired platforms and predate @podlink/icons IDs.
const legacyIds = `
  amazonmusic antennapod anytimeplayer apollo apple audacy audible breaker breez
  bullhorn castamatic castbox castro curiocaster deepcast deezer downcast fathom
  fountain gaana globalplayer goodpods google gpodder hark iheartradio instacast itunes
  ivoox jam listennotes lnbeats luminary metacast mixerbox moonfm overcast pandora
  playapod playerfm pocketcasts podbean podcastaddict podcastapp podcastguru
  podcastindex podcastrepublic podchaser podengine podfriend podhero podimo podkicker
  podknife podlp podnews podstation podurama podverse podvine podyssey radiopublic
  rephonic resso rss rssradio samsungfree siriusxm snipd sonnet soundcloud spotify
  spreaker stenofm stitcher subscribebyemail subscribeonandroid truefans tunein tunestr
  wondery youtube youtubemusic
`.trim().split(/\s+/);

function checkSvg(path) {
  const body = readFileSync(`dist/${path}`, 'utf8');
  assert.match(body, /^<svg\b.*<\/svg>\s*$/s, path);
}

test('the build serves the original badge and icon paths as SVG files', () => {
  for (const id of legacyIds) {
    checkSvg(`badges/${id}-dark.svg`);
    checkSvg(`badges/${id}-light.svg`);
    checkSvg(`icons/${id}.svg`);
  }
  checkSvg('icons/podcastguru-dark.svg');
});
