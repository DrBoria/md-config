# Changelog

All notable changes to `@md-code/config` are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.0.2] - 2026-11-29

### Changed

- `base`: stops importing `@md-code/follow-architecture/ignore.js`. The list it read
  (`IGNORE_PATHS`) is the scan scope of one repository — md-starter's apps, platform
  packages, tooling scripts and JS files — and spreading it here shipped that scope
  to every consumer. The tool now ships an empty `IGNORE_PATHS` too (0.3.3), and a
  repository states its own scope once: the rule's `ignores` option and the CLI's
  `--ignore` flags.

### Removed

- The `Known limitation` note about `ignore.js` not being exported: the published
  `@md-code/follow-architecture` does export it, and `base` no longer loads the tool.
