import { formatSelection } from "./src/format-selection.js";

(() => {
  if (globalThis.cancelJsonPicker) {
    globalThis.cancelJsonPicker();
    return;
  }

  const selectedText = window.getSelection()?.toString().trim() ?? "";
  const controller = new AbortController();
  const options = { capture: true, signal: controller.signal };
  const overlay = document.createElement("div");
  const box = document.createElement("div");
  const notice = document.createElement("div");
  overlay.attachShadow({ mode: "closed" }).append(box, notice);
  overlay.style.cssText = "all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none";
  box.style.cssText = "position:fixed;outline:2px solid #38bdf8;background:#38bdf822";
  notice.style.cssText =
    "position:fixed;top:12px;right:12px;padding:10px;background:#172554;color:white;font:14px system-ui;border-radius:6px";
  notice.setAttribute("role", "status");
  notice.textContent = "Click a code block · Press Esc to cancel";
  document.documentElement.append(overlay);

  function stop(message) {
    controller.abort();
    delete globalThis.cancelJsonPicker;
    box.remove();
    if (!message) {
      overlay.remove();
      return;
    }
    notice.textContent = message;
    setTimeout(() => overlay.remove(), 3500);
  }

  function block(event) {
    const element = event.composedPath().find(node => node instanceof Element);
    return element?.closest("pre") ?? element?.closest("code") ?? element;
  }

  function makeOutput(formatted) {
    const output = document.createElement("pre");
    output.textContent = formatted;
    output.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere;font-family:monospace";
    return output;
  }

  globalThis.cancelJsonPicker = () => stop();
  window.addEventListener(
    "pointermove",
    event => {
      const rect = block(event)?.getBoundingClientRect();
      if (rect) {
        Object.assign(box.style, {
          left: rect.left + "px",
          top: rect.top + "px",
          width: rect.width + "px",
          height: rect.height + "px",
        });
      }
    },
    options,
  );
  window.addEventListener(
    "scroll",
    () => {
      box.style.width = box.style.height = "0";
    },
    options,
  );
  window.addEventListener(
    "keydown",
    event => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        stop();
      }
    },
    options,
  );
  window.addEventListener(
    "click",
    async event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      const target = block(event);
      await formatSelection({
        selectedText,
        target,
        signal: controller.signal,
        notify: stop,
        showModal(formatted) {
          const panel = document.createElement("dialog");
          const close = document.createElement("button");
          close.textContent = "Close";
          close.addEventListener("click", () => panel.close());
          panel.addEventListener("close", () => panel.remove());
          panel.style.cssText = "max-width:85vw;max-height:80vh;overflow:auto";
          panel.append(close, makeOutput(formatted));
          document.documentElement.append(panel);
          panel.showModal();
          stop();
        },
        replace(element, formatted, language) {
          element.replaceWith(makeOutput(formatted));
          stop(`${language} formatted. Reload the page to restore the original.`);
        },
      });
    },
    options,
  );
})();
