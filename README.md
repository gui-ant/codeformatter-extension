# Code Formatter — Firefox and Chrome

A Firefox extension that formats supported code locally in the browser. It uses language metadata when available and conservative source detection otherwise. Unsupported, invalid, or ambiguous code is left unchanged.

![Firefox](https://img.shields.io/badge/Firefox-WebExtension-FF7139?logo=firefoxbrowser&logoColor=white)
![Manifest](https://img.shields.io/badge/Manifest-V3-blue)
![Version](https://img.shields.io/badge/version-2.0.0-blue)

## Supported languages

| Language | Detection |
| --- | --- |
| JavaScript, TypeScript, JSON, CSS, HTML/XML, YAML, GraphQL, Java | Language metadata or high-confidence local source detection |
| Markdown | Language metadata (`language-markdown` or `lang-md`) |

Formatting uses bundled Prettier parsers and `prettier-plugin-java`. JSON uses two-space indentation and Java uses four spaces. Other formats use Prettier defaults.

When metadata is present, use a `data-language` attribute or a class such as `language-typescript` / `lang-js`. If metadata conflicts, the extension asks you to resolve it instead of guessing. If automatic detection is uncertain or the language is unsupported, the code is not changed.

## Build and test

Requires Node.js and npm. From the project root:

```powershell
npm ci
npm test
npm run build
npm run build:chrome
```

The build creates `dist/picker.js` and copies the Java and web-tree-sitter WebAssembly assets into `dist/`. These are required at runtime; do not install the extension from the source tree before running the build.

The Chrome build creates a self-contained extension in `build/chrome/`. Both builds use the same formatter and detection code.

## Installation

### Temporary installation for development

1. Run the build commands above.
2. Open Firefox and navigate to `about:debugging#/runtime/this-firefox`.
3. Select **Load Temporary Add-on** and choose the root `manifest.json`.
4. Open a page containing supported code and click the extension icon.

Temporary installations are removed when Firefox restarts.

### Chrome development installation

1. Run `npm run build:chrome`.
2. Open `chrome://extensions`, enable **Developer mode**, and select **Load unpacked**.
3. Select the `build/chrome` directory.
4. Open a page containing supported code and click the extension icon.

### Permanent installation

For standard Firefox releases, submit the built package through the [Mozilla Add-on Developer Hub](https://addons.mozilla.org/developers/) for signing. For Chrome, submit the Chrome package through the Chrome Web Store Developer Dashboard.

## How to use

1. Click the extension icon.
2. Hover over the code or text to highlight it, then click.
3. The extension formats the selected element in place. If you selected an excerpt before clicking the icon, the formatted excerpt opens in a dialog and the page is unchanged.

Press `Esc` or click the extension icon again to cancel. Reload the page to restore an element replaced by formatted output.

## Packaging

Create the build and archive with the manifest at its root:

```powershell
.\bundle.ps1 -FileName firefox-formatter.zip
.\bundle.ps1 -Browser chrome -FileName chrome-formatter.zip
```

The archive must include `dist/picker.js` and both `.wasm` files under `dist/`. Submit the ZIP through the Mozilla Developer Hub. When preparing a release, update the version in `manifest.json` and the badge above; keep the Gecko extension ID unchanged for update continuity.
For Chrome, submit the Chrome ZIP through the Chrome Web Store Developer Dashboard.

## Permissions and privacy

| Permission | Purpose |
| --- | --- |
| `activeTab` | Temporary access to the active tab after you activate the extension. |
| `scripting` | Injects the bundled picker into the active tab. |

Code detection and formatting run locally. The extension makes no runtime network requests, does not transmit or store processed code, and includes the Java grammar as a local WebAssembly asset.

## Limitations

- Only languages with bundled parsers are supported. Markdown requires language metadata for reliable detection.
- Source detection is intentionally conservative; short or ambiguous snippets are left unchanged.
- Replacing an element can remove its internal components and event handlers. Use text selection to preview formatted output without changing the page.
- Browsers restrict script injection on some internal browser and extension store pages.
