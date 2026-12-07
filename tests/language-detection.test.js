import assert from "node:assert/strict";
import test from "node:test";

async function loadDetector() {
  const { detectLanguage } = await import("../src/language-detection.js");
  return detectLanguage;
}

function makeElement({
  tagName = "span",
  attributes = {},
  className = "",
  parentElement = null,
  childCode = null,
} = {}) {
  const element = {
    tagName: tagName.toUpperCase(),
    className,
    parentElement,
    getAttribute(name) {
      return attributes[name] ?? null;
    },
  };
  element.closest = () => {
    let current = element;
    while (current) {
      if (current.tagName === "CODE" || current.tagName === "PRE") return current;
      current = current.parentElement;
    }
    return null;
  };
  element.querySelector = selector => (selector === "code" ? childCode : null);
  return element;
}

test("prefersExplicitLanguageMetadata", async () => {
  const detectLanguage = await loadDetector();
  const target = makeElement({
    tagName: "code",
    attributes: { "data-language": "typescript" },
  });

  assert.deepEqual(detectLanguage("class Example {}", target), {
    status: "identified",
    language: "typescript",
    parser: "typescript",
  });
});

test("recognizesMetadataAliases", async () => {
  const detectLanguage = await loadDetector();
  const target = makeElement({ className: "hljs language-js" });

  assert.deepEqual(detectLanguage("const value=1", target), {
    status: "identified",
    language: "javascript",
    parser: "babel",
  });
});

test("reportsExplicitUnsupportedLanguage", async () => {
  const detectLanguage = await loadDetector();
  const target = makeElement({ className: "language-rust" });

  assert.deepEqual(detectLanguage("fn main() {}", target), {
    status: "unsupported",
    language: "rust",
  });
});

test("readsMetadataFromCodeNestedInsidePre", async () => {
  const detectLanguage = await loadDetector();
  const target = makeElement({
    tagName: "pre",
    childCode: makeElement({ tagName: "code", className: "language-js" }),
  });

  assert.deepEqual(detectLanguage("const value=1", target), {
    status: "identified",
    language: "javascript",
    parser: "babel",
  });
});

test("rejectsConflictingMetadataOnPreAndNestedCode", async () => {
  const detectLanguage = await loadDetector();
  const target = makeElement({
    tagName: "pre",
    className: "language-json",
    childCode: makeElement({ tagName: "code", className: "language-java" }),
  });

  assert.deepEqual(detectLanguage("{}", target), { status: "ambiguous" });
});

test("detectsHighConfidenceSupportedSource", async () => {
  const detectLanguage = await loadDetector();
  const source = `function greet(name) {
  const message = "hello " + name;
  console.log(message);
  return message;
}`;

  assert.deepEqual(detectLanguage(source), {
    status: "identified",
    language: "javascript",
    parser: "babel",
  });
});

test("detectsJavaFromLanguageSpecificSyntax", async () => {
  const detectLanguage = await loadDetector();
  const source = `public class Example {
  public static void main(String[] args) {
    System.out.println("Hello");
  }
}`;

  assert.deepEqual(detectLanguage(source), {
    status: "identified",
    language: "java",
    parser: "java",
  });
});

test("detectsGraphqlOperations", async () => {
  const detectLanguage = await loadDetector();

  assert.deepEqual(
    detectLanguage("query GetUser($id: ID!) { user(id: $id) { id name email } }"),
    { status: "identified", language: "graphql", parser: "graphql" },
  );
});

test("doesNotClassifyTypeScriptInterfacesAsGraphql", async () => {
  const detectLanguage = await loadDetector();
  const source = `interface User {
  id: number;
  name: string;
}
function getUser(id: number): User {
  return { id, name: String(id) };
}`;

  assert.deepEqual(detectLanguage(source), {
    status: "identified",
    language: "typescript",
    parser: "typescript",
  });
});

test("doesNotClassifyTypeScriptEnumsAsGraphql", async () => {
  const detectLanguage = await loadDetector();

  assert.deepEqual(detectLanguage("enum Direction { Up, Down }"), {
    status: "ambiguous",
  });
});

test("returnsAmbiguousForShortOrConflictingSource", async () => {
  const detectLanguage = await loadDetector();
  const ambiguous = ["{foo}", "return true;"];

  for (const source of ambiguous) {
    assert.deepEqual(detectLanguage(source), { status: "ambiguous" });
  }
});
