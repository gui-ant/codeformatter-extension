import * as prettier from "prettier/standalone";
import * as babelPlugin from "prettier/plugins/babel.mjs";
import * as cssPlugin from "prettier/plugins/postcss.mjs";
import * as estreePlugin from "prettier/plugins/estree.mjs";
import * as graphqlPlugin from "prettier/plugins/graphql.mjs";
import * as htmlPlugin from "prettier/plugins/html.mjs";
import * as markdownPlugin from "prettier/plugins/markdown.mjs";
import * as typescriptPlugin from "prettier/plugins/typescript.mjs";
import * as yamlPlugin from "prettier/plugins/yaml.mjs";
import javaPlugin from "prettier-plugin-java";

export const parserPlugins = {
  babel: [babelPlugin, estreePlugin],
  typescript: [typescriptPlugin, estreePlugin],
  json: [babelPlugin, estreePlugin],
  css: [cssPlugin],
  html: [htmlPlugin],
  yaml: [yamlPlugin],
  markdown: [markdownPlugin],
  graphql: [graphqlPlugin],
  java: [javaPlugin],
};

export const languageAliases = Object.freeze({
  javascript: "javascript",
  js: "javascript",
  ecmascript: "javascript",
  typescript: "typescript",
  ts: "typescript",
  json: "json",
  css: "css",
  html: "html",
  xml: "html",
  yaml: "yaml",
  yml: "yaml",
  markdown: "markdown",
  md: "markdown",
  graphql: "graphql",
  gql: "graphql",
  java: "java",
});

export const languageParsers = Object.freeze({
  javascript: "babel",
  typescript: "typescript",
  json: "json",
  css: "css",
  html: "html",
  yaml: "yaml",
  markdown: "markdown",
  graphql: "graphql",
  java: "java",
});

function normalizeJavaWhitespace(source) {
  let normalized = "";
  let index = 0;
  let state = "code";

  while (index < source.length) {
    const character = source[index];
    const next = source[index + 1];

    if (state === "line-comment") {
      normalized += character;
      index += 1;
      if (character === "\n") state = "code";
      continue;
    }

    if (state === "block-comment") {
      if (character === "*" && next === "/") {
        normalized += "*/";
        index += 2;
        state = "code";
      } else {
        normalized += character;
        index += 1;
      }
      continue;
    }

    if (state === "string" || state === "character") {
      normalized += character;
      index += 1;
      if (character === "\\" && index < source.length) {
        normalized += source[index];
        index += 1;
      } else if (
        (state === "string" && character === '"') ||
        (state === "character" && character === "'")
      ) {
        state = "code";
      }
      continue;
    }

    if (state === "text-block") {
      if (character === "\\" && index + 1 < source.length) {
        normalized += source.slice(index, index + 2);
        index += 2;
      } else if (source.startsWith('"""', index)) {
        normalized += '"""';
        index += 3;
        state = "code";
      } else {
        normalized += character;
        index += 1;
      }
      continue;
    }

    if (character === "/" && next === "/") {
      normalized += "//";
      index += 2;
      state = "line-comment";
    } else if (character === "/" && next === "*") {
      normalized += "/*";
      index += 2;
      state = "block-comment";
    } else if (source.startsWith('"""', index)) {
      normalized += '"""';
      index += 3;
      state = "text-block";
    } else if (character === '"') {
      normalized += character;
      index += 1;
      state = "string";
    } else if (character === "'") {
      normalized += character;
      index += 1;
      state = "character";
    } else {
      normalized += character === "\u00a0" ? " " : character;
      index += 1;
    }
  }

  return normalized;
}

export async function formatCode(source, parser) {
  const plugins = parserPlugins[parser];
  if (!plugins) {
    throw new RangeError(`Unsupported parser: ${parser}`);
  }

  return prettier.format(parser === "java" ? normalizeJavaWhitespace(source) : source, {
    parser,
    plugins,
    tabWidth: parser === "java" ? 4 : 2,
    printWidth: parser === "json" ? 1 : 80,
  });
}
