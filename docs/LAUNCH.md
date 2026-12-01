# Launch and portfolio guide

## Stage 1 — Understand the project

The initial implementation is provided. Review README.md, then read `manifest.json`, `anchors.js` and `content.js` in that order. Trace a quick save from the button handler to anchor capture, storage and restoration. Make one meaningful change yourself and write a test for it (e.g. a keyboard shortcut, clear-quick-save control or improved text matching). Keep an honest record of what you built and what AI helped generate.

## Stage 2 — Install and validate

On desktop Chrome, extract the source archive to a permanent folder. Go to `chrome://extensions`, turn on Developer mode, click Load unpacked and choose `chatmark/extension/`. Refresh an existing chat. The toolbar extension icon can be pinned through the puzzle-piece menu, but the actual bookmark UI is on the chat page.

Manual acceptance checklist (record PASS/FAIL yourself):

- [ ] Extension loads without manifest or runtime errors.
- [ ] Open a long chat, scroll midway, click Quick save, scroll away, then Go to saved. Check the original paragraph.
- [ ] Click Back to previous spot. Confirm the jump returns where you were.
- [ ] Create at least three bookmarks at different points, choose colors, navigate using list and rail.
- [ ] Select a paragraph, bookmark it, and jump back to that paragraph.
- [ ] Rename/recolor a bookmark, search by its name, delete it.
- [ ] Reload the page and reopen Chrome; verify saved marks remain.
- [ ] Switch to another existing chat without refreshing; ensure bookmarks are isolated and reappear on switching back.
- [ ] Bookmark an old message, switch to another chat, return to the original chat with older messages initially unloaded, and click the bookmark. Verify that history loads and the original message is found. Try cancelling and switching chats during recovery.
- [ ] Change window size and chat theme, drag panel and collapse/reopen it.
- [ ] Use keyboard Tab, Enter and Escape; check focus visibility. Test reduced motion if possible.
- [ ] Edit/regenerate a bookmarked message; verify an explicit missing-target warning rather than assuming the same text was found.
- [ ] Inspect extension errors via chrome://extensions. If a test fails, record browser version, steps and expected vs actual behavior. Avoid recording private chats.

## Stage 3 — Publish source on GitHub

Recommended: install GitHub Desktop from https://desktop.github.com/ and sign in. Choose File > Add local repository, browse to the extracted `chatmark` folder and, if it is not a Git repository, select the option to create a repository there. Confirm the repository root contains README.md, extension/, tests/ and .github/. Do not create a second nested folder. Commit all source files if they are not already committed. Choose Publish repository, set name to `chatmark-extension`, uncheck Keep this code private, then publish. Verify the public repo in a browser. Do not upload personal conversation data or browser profile files.

Alternative terminal workflow (after installing Git): open a terminal in the `chatmark` folder, then:

```sh
git init -b main
git add .
git commit -m "Add ChatMark conversation bookmark extension"
```

Create an empty public repository named `chatmark-extension` at https://github.com/new (do not initialize it with another README or license). Copy the HTTPS repository URL and replace `YOUR_USERNAME` below:

```sh
git remote add origin https://github.com/YOUR_USERNAME/chatmark-extension.git
git push -u origin main
```

Authenticate using GitHub's supported browser/credential flow. If Git requests your name/email, set them with `git config user.name "Your Name"` and `git config user.email "YOUR_GITHUB_NOREPLY_EMAIL"` in this repository and retry. Never commit access tokens.

## Stage 4 — Make it portfolio-ready

- Inspect the Actions tab; both test jobs should pass. Fix failures before adding a release. The browser workflow uploads fixture screenshots when it succeeds; download them and commit one to docs/ if desired. Alternatively take screenshots in Chrome using a synthetic, non-private conversation. Add `![ChatMark demo](docs/demo-dark.png)` to README once the image exists.
- Record a short demo showing quick save, navigation, three colored marks and persistence. Add the video or GIF to README.
- In GitHub repo About, add a description and topics: `chrome-extension`, `javascript`, `manifest-v3`, `productivity`, `chatgpt`, `browser-extension`.
- Pin the repo on your GitHub profile (Customize your pins). Add the public repository link to your résumé. Verify the link while signed out.
- After manual checks and CI pass, create a GitHub Release named v1.0.0 and attach the extension-only ZIP. This is not the same as Chrome Web Store publication.

Suggested repository description: Local-first Chrome extension for bookmarking and restoring reading positions in long ChatGPT conversations.

Suggested résumé bullet after you personally validate and contribute: Developed and tested a Manifest V3 Chrome extension for navigating long AI conversations, using DOM-based anchors, Shadow DOM UI isolation and local storage. Adjust wording to reflect your actual contribution and disclose AI assistance when relevant. Do not invent users, download counts or performance improvements.

Interview preparation: explain why scroll coordinates alone are fragile; how matching falls back when a message changes; why local storage and restricted host access matter; how Shadow DOM reduces style conflicts; what you would change to handle multi-tab concurrency and exact text ranges. Be able to reproduce a bug and show your own fix and test.

## Stage 5 — Optional Chrome Web Store publication

Local use and GitHub publishing are free and do not require the store. For public store installation, register at https://chrome.google.com/webstore/devconsole/ (Google requires a one-time developer registration fee). Verify your account and follow current dashboard requirements. Choose Add new item and upload the extension-only ZIP (manifest.json at root), not the full source archive. Add listing name, description, icon, real screenshots and required privacy/support details. Use the public GitHub URL of PRIVACY.md for the policy; provide a contact address if required. Explain storage and the two ChatGPT content-script matches as necessary for bookmarks. Review the current data-use questionnaire against the actual code and submit for review. Approval is not guaranteed. Check name/trademark availability before public listing. Official guide: https://developer.chrome.com/docs/webstore/publish/.

After approval, add the store listing URL to README and test installation through the store. For each new release increment manifest and package versions, run checks, regenerate ZIP and update GitHub/store as appropriate.


## v1.0.2 regression checklist

Update an existing unpacked installation by replacing the contents of its original extension folder, then click Reload in chrome://extensions and refresh ChatGPT. Do not remove the extension if you want to retain local data. Create fresh bookmarks to exercise the new anchor format.

- [ ] Create bookmarks near the beginning, middle and end of a long chat.
- [ ] From the first message, jump to the last bookmark, then back to the first. Repeat several times. Verify the actual bookmarked paragraph, not just the scroll location.
- [ ] Switch chats and return; jump to an initially unloaded bookmark.
- [ ] Resize the window and repeat; cancel a search by scrolling manually.
- [ ] If a target is unavailable, verify that a failure is shown rather than a wrong-section success.
