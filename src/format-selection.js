import { detectLanguage } from "./language-detection.js";
import { formatCode } from "./formatter.js";

function isSyntaxError(error) {
  return error instanceof SyntaxError || error?.message?.startsWith("Failed to parse:");
}

export async function formatSelection(
  { selectedText, target, showModal, replace, notify, signal },
  { detect = detectLanguage, format = formatCode } = {},
) {
  const excerpt = selectedText?.trim() ?? "";
  const source = (excerpt || target?.innerText || target?.textContent || "").trim();
  if (!source) {
    notify("Select a block of code.");
    return;
  }

  const result = detect(source, target);
  if (result.status === "unsupported") {
    notify(`The language "${result.language}" is not supported. The original code was left unchanged.`);
    return;
  }
  if (result.status !== "identified") {
    notify("Could not safely identify the language. The original code was left unchanged.");
    return;
  }

  let formatted;
  try {
    formatted = await format(source, result.parser);
  } catch (error) {
    if (signal?.aborted) return;
    console.error("Local code formatting failed", error);
    notify(
      isSyntaxError(error)
        ? `Invalid ${result.language} code. The original code was left unchanged.`
        : `The ${result.language} formatter failed; the original code was left unchanged.`,
    );
    return;
  }

  if (signal?.aborted) return;
  if (excerpt) showModal(formatted, result.language);
  else replace(target, formatted, result.language);
}
