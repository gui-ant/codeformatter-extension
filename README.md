# Code Formatter — Firefox

A Mozilla Firefox extension that formats JSON and indents Java code snippets directly on a web page, without requiring external editors or online services.

Useful for inspecting API responses, logs, and code snippets that are not properly indented.

![Firefox](https://img.shields.io/badge/Firefox-WebExtension-FF7139?logo=firefoxbrowser&logoColor=white)
![Manifest](https://img.shields.io/badge/Manifest-V3-blue)
![Version](https://img.shields.io/badge/version-1.1.2-blue)

## Features

- Visual selection of page elements, with highlighting on hover.
- Automatic detection of valid JSON and indentation with two spaces.
- Preserves key order, duplicate keys, numeric literals, and JSON string escapes.
- Indents Java snippets with four spaces, accounting for braces, comments, strings, and text blocks.
- Formats directly on the page or in a modal window when text has already been selected.
- Cancels selection with the `Esc` key or by clicking the extension icon again.
- Fully local processing, with no external runtime dependencies.

## Installation

### Temporary installation for development

1. Clone or download this repository.
2. Open Firefox and navigate to `about:debugging#/runtime/this-firefox`.
3. Select **Load Temporary Add-on**.
4. Select the `manifest.json` file in the project root.
5. Open a web page and click the extension icon.

Temporary installation is removed when Firefox is restarted.

### Permanent installation

For standard Firefox releases, the extension must be signed by Mozilla. For public or private distribution, submit the package through the [Mozilla Add-on Developer Hub](https://addons.mozilla.org/developers/).

After signing, install the `.xpi` file provided by Mozilla or install the extension from its Firefox Add-ons page, if it is published.

## How to Use

### Format a page element

1. Open a page containing JSON or Java code.
2. Click the extension icon in the Firefox toolbar.
3. Hover over the desired element. A blue outline indicates an selectable element.
4. Click the element to replace it with the indented code.

To restore the original content, reload the page. To cancel before selecting an element, press `Esc` or click the extension icon again.

### Format only a text excerpt

1. Select the desired text with the mouse.
2. Click the extension icon.
3. Click a page element.
4. View the result in a modal window without replacing the original element.

## Examples

### JSON

Before:

```json
{"id":1,"name":"Example","active":true,"items":[1,2,3]}
```

After:

```json
{
  "id": 1,
  "name": "Example",
  "active": true,
  "items": [
    1,
    2,
    3
  ]
}
```

### Java

Before:

```java
public class Example {
public void execute() {
if (true) {
System.out.println("Hello");
}
}
}
```

After:

```java
public class Example {
    public void execute() {
        if (true) {
            System.out.println("Hello");
        }
    }
}
```

## Project Structure

```text
.
├── manifest.json    # Extension configuration and permissions (Manifest V3)
├── background.js    # Extension activation and selector injection
├── picker.js        # Element selection and formatting logic
├── icon.svg         # Extension icon
└── README.md        # Project documentation
```

## Technologies

- JavaScript (Vanilla JS)
- Firefox WebExtensions API
- Manifest V3
- HTML and CSS
- SVG

No dependencies need to be installed and no build process needs to be run.

## Permissions and Privacy

| Permission | Purpose |
| --- | --- |
| `activeTab` | Temporary access to the active tab when the user activates the extension. |
| `scripting` | Injects the selection and formatting script into the page. |

The extension does not collect or transmit data, use external services, or store processed code. Formatting takes place locally in the browser.

## Limitations

- Java formatting is based on indentation rules, not a complete parser. It does not reorganize instructions written on the same line or validate Java syntax.
- Text that is not valid JSON and contains braces or semicolons may be interpreted as Java.
- Replacing an element may remove its internal components and associated events. To avoid changing the page, use text selection with display in a modal window.
- The extension does not work on pages where Firefox restricts script injection, such as certain internal browser pages.

## Packaging and Distribution

From the project root, run:

```bash
zip firefox-formatter.zip manifest.json background.js picker.js icon.svg
```

Alternatively, in PowerShell:

```powershell
Compress-Archive -Path manifest.json,background.js,picker.js,icon.svg -DestinationPath firefox-formatter.zip -Force
```

Submit the ZIP file through the Mozilla Developer Hub. The `manifest.json` file must be in the root of the package.

When preparing a new release, update the `version` field in `manifest.json` and keep the `browser_specific_settings.gecko.id` identifier to ensure update continuity.

## Contributing

Suggestions, bug fixes, and proposals for new features may be submitted through issues or pull requests.
