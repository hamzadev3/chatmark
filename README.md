# ChatMark

**Your conversation compass.** A local-first Chrome extension for bookmarking important sections of long ChatGPT conversations.

![ChatMark icon](extension/icons/128.png)

Long AI conversations are difficult to navigate. Browser bookmarks point to an entire URL, not a particular paragraph. ChatMark adds a collapsible floating control that lets you capture your reading position, save named sections, and jump back without losing your place.

## Features

- Quick save and restore a reading position for each conversation.
- Named, color-coded bookmarks with search, editing and deletion.
- Bookmark selected text or the paragraph around your reading position.
- Return to the position you were reading before a jump.
- Clickable color markers down the right edge of the page.
- Collapsible panel, vertically draggable handle, light/dark themes and reduced-motion support.
- Local storage; no accounts, backend, third-party runtime libraries or analytics.

## Install locally

1. Download or clone this repository, then extract the ZIP if needed.
2. In desktop Chrome, visit `chrome://extensions`.
3. Enable **Developer mode**, choose **Load unpacked**, and select the `extension/` directory (the one containing `manifest.json`).
4. Refresh an existing ChatGPT conversation. Click the green bookmark icon on the right.

No npm install or build is necessary to use the extension. See [launch guide](docs/LAUNCH.md) for publishing and portfolio steps.

## Usage

**Quick save** overwrites the temporary saved spot for this conversation; **Go to saved** returns there. **Bookmark this spot** opens an editor for a permanent bookmark. To target a specific paragraph, select text in the chat before opening the editor. Clicking a named bookmark or rail marker jumps to it; **Back to previous spot** toggles between your current and previous reading locations.

## Architecture

```mermaid
flowchart LR
    A[ChatGPT conversation DOM] --> B[Anchor capture and resolution]
    C[Floating Shadow DOM UI] --> B
    B --> C
    C --> D[Chrome local storage]
    D --> C
    B --> E[Scroll container]
```

| Component | Responsibility |
|---|---|
| `extension/manifest.json` | Manifest V3; restricts execution to ChatGPT domains |
| `extension/anchors.js` | DOM traversal, scroll-container detection, capture, matching and coordinate restoration |
| `extension/content.js` | Shadow DOM interface, interactions, conversation routing and persistence |
| `extension/popup.*` | Toolbar entry point and usage hint |
| `tests/` | Node unit tests and Playwright browser fixture |
| `scripts/` | Manifest checks and extension-only ZIP packaging |

### Anchor resolution

A raw scroll offset breaks when content is inserted or the viewport changes. Instead, the anchor records the stable message ID when available, a normalized message excerpt, a paragraph excerpt/index, and offsets relative to the paragraph and viewport. Resolution attempts message ID first, then a unique matching text prefix (or a matching duplicate index). Once the message is found it resolves the paragraph. If the paragraph no longer exists it falls back to the message. When a saved message ID is available, navigation requires that ID rather than guessing from duplicated text. When a target is missing, a cancellable search scrolls to the oldest loaded messages to trigger history loading, checks each newly loaded batch, and stops after at most 12 attempts or when the page stops changing. If it cannot find the target, it reports failure and tries to restore the original position. Rail markers are hidden for unloaded targets; bookmarks remain available in the list.

ChatGPT is a single-page application. A lightweight route check switches the per-conversation storage key on navigation. Shadow DOM isolates extension UI styles from the website. The only Chrome API permission requested is `storage`; content-script access is limited to the two ChatGPT hosts. User-entered strings are inserted with `textContent`, not HTML.

## Development and tests

Requires Node.js 20+ for unit tests, and Python 3 for packaging. The extension itself needs neither.

```sh
npm run check
npm test
```

Optional browser integration test (uses a disposable localhost-only copy of the manifest and a synthetic conversation, not an account):

```sh
python -m pip install -r requirements-test.txt
python -m playwright install chromium
python tests/browser_test.py
```

On Linux, Playwright may require `python -m playwright install --with-deps chromium`. GitHub Actions runs both test groups; browser tests create demo screenshots in `docs/` when successful. The initial delivery passed eleven unit tests and manifest/syntax checks. Browser execution was blocked by the managed Chromium environment, so browser results and live-site compatibility are not yet verified. Run the [manual acceptance checklist](docs/LAUNCH.md) before releasing.

Package for distribution:

```sh
python scripts/package.py
```

## Known limitations

- ChatGPT DOM selectors are not a stable public API; layout changes or virtualized/unloaded messages can require maintenance. Recovery depends on the site loading older history when scrolled to the top; exceptionally slow loading, removed or regenerated message IDs, or other pagination behavior can prevent a jump.
- Selected text bookmarks navigate to the containing paragraph rather than the exact character offset. Reflow can alter pixel-level positioning.
- Rail markers are approximate and can overlap when many bookmarks are close together.
- No sync, backup/export or cross-platform chat support; simultaneous edits to the same chat in separate tabs may overwrite one another.
- Saved chat URLs are required; unsaved/new or temporary conversations may not support bookmarks.
- Stored excerpts can contain sensitive text. See [privacy policy](PRIVACY.md).

## Roadmap

- Import/export bookmarks and optional synchronization.
- Stronger text-range anchoring and improved recovery for regenerated messages and virtualized history.
- Cross-tab conflict handling, keyboard shortcuts and accessibility testing.
- Support for other AI chat websites after the core experience is validated.

## License and attribution

MIT licensed; see [LICENSE](LICENSE). Independent project, not affiliated with OpenAI. The initial scaffold was developed with AI assistance; review, validate and extend the implementation before presenting it as your own engineering work.
