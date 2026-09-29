import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import tsx from "shiki/langs/tsx.mjs";
import vitesseDark from "shiki/themes/vitesse-dark.mjs";

const highlighter = createHighlighterCore({
  langs: [tsx],
  themes: [vitesseDark],
  engine: createJavaScriptRegexEngine(),
});

export async function highlightCode(source: string): Promise<string> {
  return (await highlighter).codeToHtml(source, {
    lang: "tsx",
    theme: "vitesse-dark",
  });
}
