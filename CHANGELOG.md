# Changelog

## 1.0.2 — Experimental

- Add bidirectional recovery through overlapping scroll windows.
- Replace duplicate index matching with full-text fingerprints and contextual matching.
- Capture text-node character anchors where available.
- Re-resolve and verify scroll destinations after layout changes.
- Preserve saved anchors during navigation; cancel on chat switch, newer jump or manual wheel/touch scrolling.
- Add virtualized-history regression tests and run DOM tests in CI.
- Existing records are retained when updating in place; recreate older bookmarks for stronger anchors.

## 1.0.1 — Experimental

- Fix toolbar navigation to use the active tab.
- Broaden message and fallback text-block detection.

## 1.0.0 — Experimental

- Initial floating bookmark panel, local storage, conversation isolation and history recovery.
