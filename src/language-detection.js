import hljs from "highlight.js/lib/core";
import css from "highlight.js/lib/languages/css";
import graphql from "highlight.js/lib/languages/graphql";
import html from "highlight.js/lib/languages/xml";
import java from "highlight.js/lib/languages/java";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import typescript from "highlight.js/lib/languages/typescript";
import yaml from "highlight.js/lib/languages/yaml";
import { languageAliases, languageParsers, parserPlugins } from "./formatter.js";

const classifierLanguages = {
  javascript: { language: "javascript", grammar: javascript },
  typescript: { language: "typescript", grammar: typescript },
  json: { language: "json", grammar: json },
  css: { language: "css", grammar: css },
  xml: { language: "html", grammar: html },
  yaml: { language: "yaml", grammar: yaml },
  graphql: { language: "graphql", grammar: graphql },
  java: { language: "java", grammar: java },
};

for (const [name, { grammar }] of Object.entries(classifierLanguages)) {
  hljs.registerLanguage(name, grammar);
}

const detectableLanguages = Object.entries(classifierLanguages)
  .filter(([, { language }]) => parserPlugins[languageParsers[language]])
  .map(([name]) => name);

function metadataValues(element) {
  if (!element) return [];

  const values = [];
  const attribute = element.getAttribute?.("data-language")?.trim();
  if (attribute) values.push(attribute);

  const className =
    typeof element.className === "string"
      ? element.className
      : element.getAttribute?.("class") ?? "";
  for (const match of className.matchAll(/(?:^|\s)(?:language|lang)-([a-z0-9_-]+)/gi)) {
    values.push(match[1]);
  }

  return [...new Set(values.map(value => value.toLowerCase()))];
}

function metadataResult(elements) {
  const values = [...new Set(elements.flatMap(metadataValues))];
  if (values.length === 0) return null;

  const languages = new Set(values.map(value => languageAliases[value] ?? value));
  if (languages.size > 1) return { status: "ambiguous" };

  const language = languages.values().next().value;
  const parser = languageParsers[language];
  if (!parser) return { status: "unsupported", language };
  return { status: "identified", language, parser };
}

function readMetadata(element) {
  return metadataResult([
    element,
    element?.closest?.("code, pre"),
    element?.querySelector?.("code"),
  ]);
}

function detectJava(source) {
  const javaDeclaration =
    /\b(?:package|import)\s+[a-zA-Z_$][\w$]*(?:\.[\w$*]+)*\s*;/m.test(source) ||
    /\bSystem\s*\.\s*out\s*\.\s*(?:print|println|printf)\s*\(/.test(source) ||
    /\b(?:public|protected|private|static|final|abstract|synchronized|native)\s+(?:(?:public|protected|private|static|final|abstract|synchronized|native)\s+)*(?:void|boolean|byte|short|int|long|float|double|char|[A-Z]\w*(?:\s*<[^;{}]+>)?(?:\s*\[\])?)\s+[a-z_$][\w$]*\s*\([^)]*\)\s*(?:throws\b[^{}]+)?\s*\{/m.test(
      source,
    );

  return javaDeclaration
    ? { status: "identified", language: "java", parser: "java" }
    : null;
}

function detectGraphql(source) {
  const operation =
    /\b(?:query|mutation|subscription)\s+\w+\s*(?:\([^)]*\))?\s*\{/m.test(source) ||
    /\b(?:type|input|scalar|schema|directive)\s+\w+\s*\{/m.test(source);

  return operation
    ? { status: "identified", language: "graphql", parser: "graphql" }
    : null;
}

export function detectLanguage(source, element) {
  const metadata = readMetadata(element);
  if (metadata) return metadata;

  try {
    JSON.parse(source);
    return { status: "identified", language: "json", parser: "json" };
  } catch {
    // Not JSON; continue with language-specific detection.
  }

  const javaResult = detectJava(source);
  if (javaResult) return javaResult;

  const graphqlResult = detectGraphql(source);
  if (graphqlResult) return graphqlResult;

  const result = hljs.highlightAuto(source, detectableLanguages);
  const secondRelevance = result.secondBest?.relevance ?? 0;
  if (!result.language || result.relevance < 5 || result.relevance - secondRelevance < 1) {
    return { status: "ambiguous" };
  }

  const detected = classifierLanguages[result.language];
  const parser = detected && languageParsers[detected.language];
  if (!detected || !parser) return { status: "ambiguous" };
  return { status: "identified", language: detected.language, parser };
}
