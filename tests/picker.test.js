import assert from "node:assert/strict";
import test from "node:test";
import { formatSelection } from "../src/format-selection.js";

function makeTarget(language, textContent) {
  return {
    className: `language-${language}`,
    textContent,
    innerText: textContent,
    getAttribute: () => null,
    closest: () => null,
  };
}

function makeActions() {
  const result = { modal: [], replacements: [], notices: [] };
  return {
    result,
    showModal: (formatted, language) => result.modal.push({ formatted, language }),
    replace: (target, formatted, language) =>
      result.replacements.push({ target, formatted, language }),
    notify: message => result.notices.push(message),
  };
}

test("showsFormattedExcerptInModal", async () => {
  const target = makeTarget("js", "const element = true");
  const actions = makeActions();

  await formatSelection({
    selectedText: "const answer=42",
    target,
    ...actions,
  });

  assert.deepEqual(actions.result.modal, [
    { formatted: "const answer = 42;\n", language: "javascript" },
  ]);
  assert.deepEqual(actions.result.replacements, []);
});

test("replacesElementAfterSuccessfulFormat", async () => {
  const target = makeTarget("json", '{"z":1,"a":2}');
  const actions = makeActions();

  await formatSelection({ selectedText: "", target, ...actions });

  assert.deepEqual(actions.result.replacements, [
    {
      target,
      formatted: '{\n  "z": 1,\n  "a": 2\n}\n',
      language: "json",
    },
  ]);
});

test("doesNotReplaceOnAmbiguousLanguage", async () => {
  const target = makeTarget("", "{foo}");
  const actions = makeActions();

  await formatSelection({ selectedText: "", target, ...actions });

  assert.deepEqual(actions.result.replacements, []);
  assert.deepEqual(actions.result.notices, [
    "Could not safely identify the language. The original code was left unchanged.",
  ]);
});

test("reportsUnsupportedLanguageInEnglish", async () => {
  const target = makeTarget("rust", "fn main() {}");
  const actions = makeActions();

  await formatSelection(
    { selectedText: "", target, ...actions },
    { detect: () => ({ status: "unsupported", language: "Rust" }) },
  );

  assert.deepEqual(actions.result.replacements, []);
  assert.deepEqual(actions.result.notices, [
    'The language "Rust" is not supported. The original code was left unchanged.',
  ]);
});

test("doesNotReplaceOnFormatterError", async () => {
  const target = makeTarget("js", "const answer = 42");
  const actions = makeActions();

  await formatSelection(
    { selectedText: "", target, ...actions },
    { format: async () => { throw new Error("WASM unavailable"); } },
  );

  assert.deepEqual(actions.result.replacements, []);
  assert.deepEqual(actions.result.notices, [
    "The javascript formatter failed; the original code was left unchanged.",
  ]);
});

test("reportsInvalidCodeInEnglish", async () => {
  const target = makeTarget("js", "const broken =");
  const actions = makeActions();

  await formatSelection(
    { selectedText: "", target, ...actions },
    { format: async () => { throw new SyntaxError("Invalid source"); } },
  );

  assert.deepEqual(actions.result.replacements, []);
  assert.deepEqual(actions.result.notices, [
    "Invalid javascript code. The original code was left unchanged.",
  ]);
});

test("doesNotReplaceAfterCancellationWhileFormatting", async () => {
  const target = makeTarget("js", "const answer = 42");
  const actions = makeActions();
  const controller = new AbortController();
  let finishFormatting;
  const formatting = formatSelection(
    { selectedText: "", target, signal: controller.signal, ...actions },
    { format: () => new Promise(resolve => { finishFormatting = resolve; }) },
  );

  controller.abort();
  finishFormatting("const answer = 42;\n");
  await formatting;

  assert.deepEqual(actions.result.replacements, []);
  assert.deepEqual(actions.result.modal, []);
  assert.deepEqual(actions.result.notices, []);
});

test("usesSelectedTextInsteadOfWholeElement", async () => {
  const target = makeTarget("js", "const fromElement=1");
  const actions = makeActions();

  await formatSelection({
    selectedText: "const fromSelection=2",
    target,
    ...actions,
  });

  assert.deepEqual(actions.result.modal, [
    { formatted: "const fromSelection = 2;\n", language: "javascript" },
  ]);
  assert.deepEqual(actions.result.replacements, []);
});
