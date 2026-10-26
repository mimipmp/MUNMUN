import { isHttpsUrl } from './external-links.js';

/** @typedef {'instagram'|'tiktok'} Platform */
/** @typedef {{sourceUrl:string,permalink:string}} SocialSelection */
/** @typedef {{platform:Platform,permalink:string,embedSrc:string}} SocialPost */

/** Resolve a canonical selected item, never arbitrary embed markup or a profile. @returns {SocialPost|null} */
export function resolveSocialPost(platform, selection) {
  if (!['instagram', 'tiktok'].includes(platform) || !isHttpsUrl(selection?.permalink)) return null;
  const url = new URL(selection.permalink);
  const rawPath = selection.permalink.match(/^https:\/\/[^/?#]+([^?#]*)/i)?.[1];
  if (rawPath !== url.pathname || url.port) return null;
  if (platform === 'instagram') {
    const match = url.pathname.match(/^\/(p|reel)\/([A-Za-z0-9_-]+)\/?$/);
    if (!['instagram.com', 'www.instagram.com'].includes(url.hostname) || !match) return null;
    const permalink = `https://www.instagram.com/${match[1]}/${match[2]}/`;
    return { platform, permalink, embedSrc: `${permalink}embed/` };
  }
  const match = url.pathname.match(/^\/@([A-Za-z0-9._]+)\/video\/(\d+)\/?$/);
  if (!['tiktok.com', 'www.tiktok.com'].includes(url.hostname) || !match) return null;
  return {
    platform, permalink: `https://www.tiktok.com/@${match[1]}/video/${match[2]}`,
    embedSrc: `https://www.tiktok.com/player/v1/${match[2]}?autoplay=0&loop=0&controls=1&description=1&music_info=1&rel=0`,
  };
}
