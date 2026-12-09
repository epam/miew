const BANNER = /^\/\*! .*? v(\S+) Copyright\b/;

/** Extracts the version from the first line of a built bundle, or null if there is no banner. */
export function parseBannerVersion(firstLine) {
  const match = BANNER.exec(firstLine);
  return match ? match[1] : null;
}

/**
 * Checks that a bundle was built for exactly the given release version.
 * Builds made without NODE_ENV=production append "+<date>.<hash>" to the version.
 *
 * @returns {string|null} a problem description, or null if the banner is fine
 */
export function checkBanner(firstLine, version) {
  const found = parseBannerVersion(firstLine);
  if (found === null) {
    return 'no version banner on the first line';
  }
  if (found !== version) {
    return `banner says v${found}, expected v${version}`;
  }
  return null;
}
