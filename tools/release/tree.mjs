/**
 * Parses the output of `git status --porcelain=v1 -z -uall` into a list of changed paths.
 * Entries look like "XY path\0"; renames and copies are followed by an extra "orig\0" entry.
 *
 * @returns {{status: string, file: string}[]}
 */
export function parseStatus(output) {
  const entries = output.split('\0');
  const changes = [];
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    if (entry.length > 3) {
      const status = entry.slice(0, 2);
      changes.push({ status, file: entry.slice(3) });
      if (/[RC]/.test(status)) {
        i += 1; // skip the original path
      }
    }
  }
  return changes;
}

/**
 * Returns the changes that a release is not expected to make.
 *
 * @param {string} output - `git status --porcelain=v1 -z -uall` output
 * @param {{files: Set<string>, prefixes: string[]}} expected - exact paths and directory prefixes
 */
export function unexpectedChanges(output, { files, prefixes }) {
  return parseStatus(output).filter(({ file }) => (
    !files.has(file) && !prefixes.some((prefix) => file.startsWith(prefix))
  ));
}
