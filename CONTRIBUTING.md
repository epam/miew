# Contributing to Miew

Thank you for choosing to contribute!

**THE INSTRUCTION IS UNDER CONSTRUCTION** and doesn't cover recent repository changes to monorepo. We 
apologize for any inconvenience and are going to update it soon. 

There are many ways you can do this, and you do not even have to write code at all. You could
report issues or write docs instead if you'd like. We would also be happy if you could provide a
feedback: we are eager to learn your use cases, your experience with the viewer, your
expectations. Please contact us at [miew@epam.com] or via [GitHub Issues].

[GitHub Issues]: https://guides.github.com/features/issues/
[miew@epam.com]: mailto:miew@epam.com


## Introduction

We adhere to the [Semantic Versioning] scheme. The major version number changes when the external
API changes. While there is no external API specified yet it stays at zero for now.

According to the Continuous Integration principles, all the development occurs inside
the `main` branch, and released versions are tagged on `release/vX.Y.x` branches
(see [Releasing a Version](#releasing-a-version)). We rarely use other public feature branches
as they [go against CI/CD].

There is a live [demo application] and [a set of examples] available.

[Semantic Versioning]: http://semver.org/
[go against CI/CD]: https://martinfowler.com/bliki/FeatureBranch.html
[demo application]: https://miew.opensource.epam.com/
[a set of examples]: https://miew.opensource.epam.com/examples/

## Reporting Issues

> Please **do not report sensitive / security issues** via public channels, try to contact
> maintainers privately first (e.g. at [miew@epam.com]).

We use [GitHub Issues] to keep track of tasks, enhancements, and bugs. For your convenience,
there is [an issue template] available.

It is always good to know the version of the project where the issue appears. You may learn the
exact version of the library in a comment at the first line of a compiled library code.
The demo application displays the version on `About` panel of the main menu. The full version
number consists of several parts, e.g. `0.7.10+20171225.164646.68e4556`:
  - `0.7.10` is the last release version,
  - `20171225` is the date the build took place, e.g. Dec 25, 2017,
  - `164646` is the UTC time of the build,
  - `68e4556` is a hash of the commit used for the build,
  - `-mod` suffix is appended if the project directory contained unversioned or changed files
    during the build.

[an issue template]: https://github.com/epam/miew/tree/main/.github/ISSUE_TEMPLATE


## Building and Running

First, prepare your development environment. Ensure that you installed [git] and [Node.js].
You are also encouraged to use [Yarn] package manager to guarantee that package versions are
consistent across all build machines. [NPM scripts] are used to perform development tasks.

[git]: https://git-scm.com/
[Node.js]: https://nodejs.org/
[Yarn]: https://yarnpkg.com/
[NPM scripts]: https://docs.npmjs.com/misc/scripts/

```sh
# grab the project
git clone git@github.com:epam/miew.git
cd miew

# install necessary Node.js modules
yarn

# execute the full build pipeline
cd packages/miew
yarn run ci

# run the demo application
yarn run demo
```


## Debugging

During the build process we generate source maps for the transpiled and minified demo
application. You may use browser capabilities (e.g. DevTools built into Google Chrome web browser)
or an IDE like WebStorm for debugging.

Sometimes you may need to switch the uglification off in `webpack.config.babel.js` to ensure
better debugging experience.

It might be of help to know that the demo application exports `miew` global object accessible from
the browser console.


## Making Changes

> Please make sure maintainers are expecting your changes and will consider merging them into
> main. If the changes do not fit the project roadmap, it might unfortunately happen that
> you have wasted your time.

### Core developers
Commit and push to the `origin/main` is forbidden.
All core developers should use Pull Requests. Clone the main repository and just start working 
in a new branch created from `main` branch. When you are ready create a PR and select a [reviewer].
When the PR is approved the author should merge it using "Squash and merge" approach following
with the branch deletion. **Note**:The PR should be synchonized with `main` branch at a moment of merging.

### External developers
External contributors are welcome to fork, branch and create pull-requests. Fork the project
[on GitHub] and clone your fork locally. Apply changes, run automated and manual tests to verify
that everything works correctly.

[on GitHub]: https://github.com/epam/miew
[reviewer]: #markdown-header-code-review

```sh
# grab the forked project
git clone git@github.com:username/miew.git
cd miew
git remote add upstream https://github.com/epam/miew.git

# create a branch
git checkout -b hotfix/great-fix-whatever -t origin/main

# install necessary Node.js modules
yarn

# start development server, with in-memory builds and live reload
cd packages/miew
yarn start
```

Before you commit and push, please ensure that the build is not broken:
  - Run the full build pipeline using `yarn run ci` command, it includes code linting and unit tests.
  - Verify that the demo application is working as expected (`yarn run demo`).
  - Check that examples for the library are working (see `build/examples/`).
  - It is also a good idea to run the graphics regression tests (`yarn run test:e2e`, `yarn run show:e2e`).
    Unfortunately, some tests fail yet.

### Code Review

When you create a new PR you should select a reviewer among core developers. By default we take 
2 days for a code review. If the reviewer's estimation is more than 2 days, he/she should notify the author.

When you choose a reviewer it's a good practice to select:

- an expert in the system you've changed
- or a person who should be noticed or learnt
- or an owner of changed code (default)

You can use the following list of recommendations as "what to look at" while code review:
[Google review guidelines|https://google.github.io/eng-practices/review/reviewer/looking-for.html#summary]

## Commiting

The commit message should describe what changed and why. The first line should:

- start from an uppercase verb in imperative mood,
- do not end with a period,
- be 50 characters or less.

E.g. "Add Contact Surface mode", "Change style of the terminal panel".
The second line should be empty, and then details should follow if any.

If you do not change the code but only a documentation or supplementary files, consider
adding a `[skip ci]` phrase at the end of commit message details. This will let Continuous
Integration tools to ignore the changes and to not initiate an extra build.

Before creating a PR use `git rebase` (not `git merge`) to synchronize your work with the main
repository. Ensure again that the build is not broken (see [Making Changes](#making-changes)
section).

```sh
# update
git fetch upstream
git rebase upstream/main

# lint, test and build
yarn run ci

# run automated and manual tests, etc.
...
```

## Releasing a Version

All packages (`miew`, `miew-react`, `miew-app` and the root) are released together under one
version number. `miew` and `miew-react` are published to npm by hand, from a tag, with the
scripts below (see `tools/release.mjs`). Yarn Berry does not run the npm `preversion`/`version`
hooks, so nothing happens automatically on a version bump.

Releases are cut from a `release/vX.Y.x` branch, and the same branch is used later for hotfixes.
`main` receives the result by a merge commit (not a squash), so that the tag stays reachable.

1.  Create the release branch from `main` and make sure the build is green.

        git switch main && git pull
        git switch -c release/v0.0.x
        yarn install --immutable

    Write the release notes before the next step and commit them: describe the changes under
    `[Unreleased]` in the `CHANGELOG.md` of each package. Examine the commit log and follow the links
    (PRs, issues) to refresh the knowledge. Don't copy the log blindly, summarize, reword and reorder.
    Use the following groups order: Added, Changed, Deprecated, Removed, Fixed, Security, Internal.

        git log v0.0.1..HEAD --reverse --first-parent --pretty=format:"%as - %s (%an)"

2.  Prepare the release. `prepare` refuses to run unless the working tree is clean (everything,
    including the release notes, is committed), so that the release commit contains nothing but
    the release changes.

        yarn release:prepare 0.0.2

    This sets the version in all `package.json` files, turns `[Unreleased]` into `[0.0.2]` in
    each package changelog (and fixes the links), updates the pinned `miew` versions in the
    documentation (CDN links, `"miew": "x.y.z"`), and rebuilds the committed `packages/miew/dist/`
    with `NODE_ENV=production`. That last part matters: other builds stamp the bundles with
    `0.0.2+<date>.<hash>`, and `dist/` is used by people who copy the files without a package manager.
    Nothing is committed, review the diff.

3.  Build and test everything, then verify that the result can be published.

        yarn ci
        yarn release:check

    The check fails if a changelog is not rolled, a `dist/` banner is not exactly the release
    version, an older version is left in the docs, or `miew`/`miew-react` would be packed without
    `dist/` or `types/`. It does not build anything, so run `yarn ci` first.

    It runs on the uncommitted result of `prepare`, so the tree is dirty, but it must be dirty with
    the release files only: the version files, the changelogs, the docs that pin a version and
    `packages/miew/dist/`. Any other change or untracked file fails the check, because the next
    step uses `git add -A`.

4.  Commit and tag.

        git add -A
        git commit -m "Release v0.0.2"
        git tag -a v0.0.2 -m "0.0.2"

5.  Publish from the tag. Log in to npm first (`yarn npm login`). The script refuses to run unless
    the tree is clean, `HEAD` is the tag and `release:check` passes. It publishes `miew` and then `miew-react`, which
    depends on it. Use `--dry-run` to see what would happen.

        yarn release:publish --dry-run
        yarn release:publish --otp 123456

    `miew-react` depends on `miew` as `workspace:^`. Yarn replaces it with the real version when
    packing, so always publish with `yarn`, not with `npm publish`.

6.  Push the branch and the tag.

        git push origin release/v0.0.x v0.0.2

7.  Merge the release branch into `main` with a merge commit, via a pull request.

8.  Update a release description at https://github.com/epam/miew/releases.

    *  Press button `Draft a new release`.
    *  Select the new version tag among existing and fill in a description text box with new release link and list of changes (see `CHANGELOG.md`)
    *  Press `Publish`.

### Hotfixes

Fix on the existing `release/vX.Y.x` branch, write the entry under `[Unreleased]`, and repeat steps
2-8 with the next patch version, e.g. `yarn release:prepare 0.0.3`. Merge the branch back into
`main` as usual. If a workaround on the release branch is not suitable for `main` (for example
a hard-coded dependency range instead of `workspace:^`), say so in the pull request and resolve
the conflict in favour of `main`, so that the workaround does not travel back by accident.

### By hand

If the scripts break, the steps are: set `version` in the four `package.json` files; roll the
changelogs; update the version strings found by `git grep "unpkg.com/miew@"` and
`git grep '"miew": "[0-9]'`; run `NODE_ENV=production yarn run build:js && NODE_ENV=production yarn run build:css && yarn run dist`
in `packages/miew`; and publish with `yarn workspace <miew|miew-react> npm publish --access public`.
