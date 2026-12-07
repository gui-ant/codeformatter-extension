import assert from "node:assert/strict";
import test from "node:test";

async function loadFormatter() {
  const { formatCode } = await import("../src/formatter.js");
  return formatCode;
}

test("formatsJavaScriptWithPrettier", async () => {
  const formatCode = await loadFormatter();

  assert.equal(await formatCode("const answer=42", "babel"), "const answer = 42;\n");
});

test("formatsJsonWithoutChangingKeyOrder", async () => {
  const formatCode = await loadFormatter();

  assert.equal(
    await formatCode('{"z":1,"a":2}', "json"),
    '{\n  "z": 1,\n  "a": 2\n}\n',
  );
});

test("formatsJavaWithJavaPlugin", async () => {
  const formatCode = await loadFormatter();
  const source = "class Example{void run(){System.out.println(\"ok\");}}";

  assert.equal(
    await formatCode(source, "java"),
    'class Example {\n\n    void run() {\n        System.out.println("ok");\n    }\n}\n',
  );
});

test("formatsJavaWithNonBreakingSpaceIndentation", async () => {
  const formatCode = await loadFormatter();
  const nbsp = "\u00a0";
  const source = [
    "public class Main {",
    `${nbsp.repeat(4)}public static void main(String[] args) {`,
    `${nbsp.repeat(8)}String array[] = {"Line 1", "Line 2"};`,
    `${nbsp.repeat(8)}// Line X`,
    `${nbsp.repeat(8)}for (String line : array) {`,
    `${nbsp.repeat(12)}System.out.print(line + " ");`,
    `${nbsp.repeat(8)}}`,
    `${nbsp.repeat(4)}}`,
    "}",
  ].join("\n");

  assert.equal(
    await formatCode(source, "java"),
    'public class Main {\n\n    public static void main(String[] args) {\n        String array[] = { "Line 1", "Line 2" };\n        // Line X\n        for (String line : array) {\n            System.out.print(line + " ");\n        }\n    }\n}\n',
  );
});

test("formatsJavaWithNonBreakingSpacesBetweenTokens", async () => {
  const formatCode = await loadFormatter();
  const nbsp = "\u00a0";
  const source = `public class B {\npublic static void main(String args[]) throws exception${nbsp} {\n// note${nbsp}\nthrow new exception();${nbsp.repeat(3)}\n}\n}`;

  assert.equal(
    await formatCode(source, "java"),
    `public class B {\n\n    public static void main(String[] args) throws exception {\n        // note${nbsp}\n        throw new exception();\n    }\n}\n`,
  );
});

test("preservesNonBreakingSpacesInsideJavaStringLiterals", async () => {
  const formatCode = await loadFormatter();
  const source = `class Example {\n\u00a0\u00a0\u00a0\u00a0String value = "Line\u00a01";\n}`;

  assert.equal(
    await formatCode(source, "java"),
    'class Example {\n\n    String value = "Line\u00a01";\n}\n',
  );
});

test("rejectsMalformedSource", async () => {
  const formatCode = await loadFormatter();

  await assert.rejects(formatCode("function (", "babel"));
  await assert.rejects(formatCode("class Example {", "java"));
});
