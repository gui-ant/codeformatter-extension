(() => {
  if (globalThis.cancelJsonPicker) {
    globalThis.cancelJsonPicker();
    return;
  }
  const selectedText = window.getSelection()?.toString().trim();
  const controller = new AbortController();
  const options = { capture: true, signal: controller.signal };
  const overlay = document.createElement("div");
  const box = document.createElement("div");
  const notice = document.createElement("div");
  overlay.attachShadow({ mode: "closed" }).append(box, notice);
  overlay.style.cssText = "all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none";
  box.style.cssText = "position:fixed;outline:2px solid #38bdf8;background:#38bdf822";
  notice.style.cssText = "position:fixed;top:12px;right:12px;padding:10px;background:#172554;color:white;font:14px system-ui;border-radius:6px";
  notice.setAttribute("role", "status");
  notice.textContent = "Clica no bloco de código · Esc para cancelar";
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

  globalThis.cancelJsonPicker = () => stop();
  window.addEventListener("pointermove", event => {
    const rect = block(event)?.getBoundingClientRect();
    if (rect) {
      Object.assign(box.style, {
        left: rect.left + "px", top: rect.top + "px",
        width: rect.width + "px", height: rect.height + "px"
      });
    }
  }, options);
  window.addEventListener("scroll", () => {
    box.style.width = box.style.height = "0";
  }, options);
  window.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopImmediatePropagation();
      stop();
    }
  }, options);
  window.addEventListener("click", event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const target = block(event);
    const input = (selectedText || target?.innerText || target?.textContent)?.trim();
    if (!input) {
      stop("Seleciona um bloco com código.");
      return;
    }
    let formatted;
    let language;
    try {
      JSON.parse(input);
      formatted = formatJson(input);
      language = "JSON";
    } catch {
      if (!/[;{}]/.test(input)) {
        stop("Seleciona um bloco JSON ou um excerto Java.");
        return;
      }
      formatted = indentJava(input);
      language = "Java";
    }
    const output = document.createElement("pre");
    output.textContent = formatted;
    output.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere;font-family:monospace";
    if (selectedText) {
      const panel = document.createElement("dialog");
      const close = document.createElement("button");
      close.textContent = "Fechar";
      close.addEventListener("click", () => panel.close());
      panel.addEventListener("close", () => panel.remove());
      panel.style.cssText = "max-width:85vw;max-height:80vh;overflow:auto";
      panel.append(close, output);
      document.documentElement.append(panel);
      panel.showModal();
      stop();
    } else {
      target.replaceWith(output);
      stop(language + " indentado. Recarrega a página para repor o original.");
    }
  }, options);
  
  function formatJson(input) {
    // Preserve number literals, key order, duplicate keys and string escapes.
    let depth = 0;
    let previous = "";
    const indent = () => "\n" + "  ".repeat(depth);
    return input.replace(/"(?:[^"\\]|\\[\s\S])*"|\s+|[{}\[\],:]|[^\s{}\[\],:"]+/g, (token) => {
      if (!token.trim()) return "";
      const afterOpening = previous === "{" || previous === "[";
      const closing = token === "}" || token === "]";
      if (closing) depth--;
      const prefix = (afterOpening && !closing) || (closing && !afterOpening) ? indent() : "";
      if (token === "{" || token === "[") depth++;
      previous = token;
      if (token === ",") return "," + indent();
      if (token === ":") return ": ";
      return prefix + token;
    });
  }

  function indentJava(input) {
    let depth = 0;
    let inComment = false;
    let inTextBlock = false;
    return input.split(/\r?\n/).map(line => {
      const originalTextBlock = inTextBlock;
      const trimmed = line.trim();
      const tokens = /"""|\/\*|\*\/|\/\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[{}]/g;
      let offset = depth;
      for (const match of line.matchAll(tokens)) {
        const token = match[0];
        if (inTextBlock) {
          if (token === '"""') inTextBlock = false;
          continue;
        }
        if (inComment) {
          if (token === "*/") inComment = false;
          continue;
        }
        if (token === "//") break;
        if (token === "/*") inComment = true;
        if (token === '"""') inTextBlock = true;
        if (token === "{") depth++;
        if (token === "}") {
          depth = Math.max(0, depth - 1);
          if (match.index === line.length - line.trimStart().length) offset = depth;
        }
      }
      if (originalTextBlock) return line;
      return trimmed ? "    ".repeat(offset) + trimmed : "";
    }).join("\n");
  }
})();
