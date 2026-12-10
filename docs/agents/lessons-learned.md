# Lessons Learned

Hard-won knowledge from building this codebase. When you make a mistake or discover non-obvious behavior, record it here.

## Architecture & Subsystems

- **Core Framework Agnosticism**: Never import React or frontend framework packages into `packages/miew`. The core viewer must remain a standalone, framework-agnostic WebGL library.
- **Legacy Demo vs Modern App**: `packages/miew/demo/` contains the legacy demo and is not actively developed. All new UI features and modern demo capabilities belong in `packages/miew-app` (React 19).
- **Selector Grammar Compilation**: The selection query parser in `packages/miew/src/utils/selector/` is generated using Jison. When modifying `.jison` grammar files, run `yarn jison` to regenerate the parser.

- **List Every Captured Value in Document-Listener Effects**: `DisplayPreference` registers a document click-outside listener whose closure uses `preferenceName`. With an empty dependency array it keeps the first popover's name, so after switching popovers the outside click targets the wrong one and leaves the new one open. Re-register the listener when `preferenceName` or `closePopover` change. `closePopover(name)` is name-scoped on purpose, so a stale name is a silent no-op.

## WebGL & Performance

- **GPU Memory Management**: Three.js geometries, buffer attributes, and materials must be explicitly disposed of via `.dispose()` when complex visuals or representation modes are destroyed or rebuilt.
- **Mobile & Touch Devices**: Always account for touch gestures, device pixel ratios, and mobile WebGL hardware limitations in viewer controls and UI layout.

## Tooling & Workflows

- **CLI Markdown Hygiene**: When passing multi-line Markdown or text containing backticks and code blocks to CLI tools (such as `gh issue create` or `gh issue comment`), write to a temporary file first and use `--body-file <path>` (or API `-F body=@<path>`) to prevent shell character mangling across different terminal environments.
- **Releases Are Script-Driven, Not Lifecycle-Driven**: Yarn Berry ignores `preversion`/`version`/`postversion`, so `yarn version` does nothing beyond the bump. Use `yarn release:prepare|check|publish` (`tools/release.mjs`). Publish with `yarn`, not `npm publish`, so that `miew-react`'s `workspace:^` dependency on `miew` is rewritten to a real range.
- **`packages/miew/dist/` Needs `NODE_ENV=production`**: The committed bundles are stamped with the version at build time. Without `NODE_ENV=production` the stamp is `x.y.z+<date>.<hash>`, which is what `yarn ci` produces. Only `release:prepare` builds `dist/` correctly, and `release:check` verifies the banners.
- **Dry-Run Releases in a Git Worktree Leak Tags and Long Paths**: Tags are shared between worktrees, so a `git tag` made in a throwaway worktree lands in the real repository. Delete it afterwards (`git tag -d`). On Windows, a worktree's `node_modules` can exceed path limits, so remove it with `fs.rmSync` on a `\?` path.
- **Regex Callbacks Receive Positional Arguments**: In `String.replace(regex, fn)`, a pattern with fewer capture groups than the callback expects shifts the match offset into the wrong parameter (this once turned `0.13.0` into `0.13.021`). Use named groups and read `args.at(-1)`.
