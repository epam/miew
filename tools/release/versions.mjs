export const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

// Places that pin the exact released version of `miew` and have to be updated by hand otherwise:
// CDN links and exact dependency pins in documentation. `workspace:^` and `^x.y.z` ranges
// are deliberately not matched.
const PATTERNS = [
  { kind: 'unpkg link', regex: /(?<head>unpkg\.com\/miew@)(?<version>\d+\.\d+\.\d+[^/"'\s]*)/g },
  { kind: 'dependency pin', regex: /(?<head>"miew":\s*")(?<version>\d+\.\d+\.\d+[^"]*)(?<tail>")/g },
];

const VERSION_FIELD = /^(\s*"version":\s*")([^"]*)(")/m;

// Text files that may mention the released version. Generated or historical files are skipped,
// and so is `tools/`: its tests use version strings as fixtures.
const SCANNED_EXTENSIONS = /\.(md|html|json|js|jsx|mjs|cjs|ts|yml|yaml)$/;
const SKIPPED_PATHS = /^tools\/|(^|\/)(dist|build|node_modules|\.yarn)\/|(^|\/)(CHANGELOG\.md|yarn\.lock)$|\.map$/;

/** Should the tracked file be searched for version strings? */
export function isVersionScanned(file) {
  return SCANNED_EXTENSIONS.test(file) && !SKIPPED_PATHS.test(file);
}

/** Reads the `version` field of a package.json text. */
export function readPackageVersion(text) {
  return JSON.parse(text).version;
}

/** Sets the top-level `version` field of a package.json text, keeping its formatting. */
export function setPackageVersion(text, version) {
  if (!VERSION_FIELD.test(text)) {
    throw new Error('"version" field not found');
  }
  return text.replace(VERSION_FIELD, (match, head, old, tail) => `${head}${version}${tail}`);
}

/** Lists the pinned `miew` versions found in a text. */
export function findVersionStrings(text) {
  const found = [];
  PATTERNS.forEach(({ kind, regex }) => {
    [...text.matchAll(regex)].forEach((m) => found.push({ kind, version: m.groups.version }));
  });
  return found;
}

/** Replaces all pinned `miew` versions in a text with the given one. */
export function replaceVersionStrings(text, version) {
  let count = 0;
  let out = text;
  PATTERNS.forEach(({ regex }) => {
    out = out.replace(regex, (...args) => {
      const { head, version: old, tail = '' } = args.at(-1);
      if (old !== version) {
        count += 1;
      }
      return `${head}${version}${tail}`;
    });
  });
  return { text: out, count };
}
