const UNRELEASED_HEADING = /^## \[Unreleased\][ \t]*$/m;
const UNRELEASED_LINK = /^\[Unreleased\]: (\S+?)\/compare\/(\S+?)\.\.\.HEAD[ \t]*$/m;
const SECTION_END = /^(## \[|\[[^\]]+\]: )/m;

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Does the changelog already contain a released section for the version? */
export function hasVersionSection(text, version) {
  return new RegExp(`^## \\[${escapeRegExp(version)}\\]`, 'm').test(text);
}

/** Does the `[Unreleased]` footer link compare against the given version? */
export function unreleasedLinksTo(text, version) {
  const link = UNRELEASED_LINK.exec(text);
  return Boolean(link) && link[2] === `v${version}`;
}

/**
 * Turns the `[Unreleased]` section of a Keep a Changelog file into a released one:
 * adds a fresh empty `[Unreleased]` section above it and fixes the footer links.
 *
 * @param {string} text - changelog contents
 * @param {{version: string, date: string}} release - new version and release date (YYYY-MM-DD)
 * @returns {{text: string, previousTag: string, empty: boolean}}
 *   `previousTag` is the tag the old `[Unreleased]` link compared against,
 *   `empty` is true if there were no entries to release.
 */
export function rollChangelog(text, { version, date }) {
  const eol = text.includes('\r\n') ? '\r\n' : '\n';

  if (hasVersionSection(text, version)) {
    throw new Error(`a section for ${version} already exists`);
  }
  const heading = UNRELEASED_HEADING.exec(text);
  if (!heading) {
    throw new Error('"## [Unreleased]" heading not found');
  }
  const link = UNRELEASED_LINK.exec(text);
  if (!link) {
    throw new Error('"[Unreleased]: .../compare/<tag>...HEAD" link not found');
  }

  const afterHeading = text.slice(heading.index + heading[0].length);
  const end = SECTION_END.exec(afterHeading);
  const body = end ? afterHeading.slice(0, end.index) : afterHeading;
  const previousTag = link[2];

  const rolled = text
    .replace(UNRELEASED_LINK, (match, base) => (
      `[Unreleased]: ${base}/compare/v${version}...HEAD${eol}`
      + `[${version}]: ${base}/compare/${previousTag}...v${version}`
    ))
    .replace(UNRELEASED_HEADING, () => (
      `## [Unreleased]${eol}${eol}## [${version}] - ${date}`
    ));

  return { text: rolled, previousTag, empty: body.trim() === '' };
}
