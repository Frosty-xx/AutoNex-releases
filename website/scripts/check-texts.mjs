/** Lists the French texts of the code that have no English or Arabic translation, and the translations that nothing uses. */
import { readdirSync, readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");
const code = readdirSync(new URL("../src", import.meta.url), { recursive: true }).filter((file) => /\.tsx?$/.test(file) && !/(i18n|site)\.ts$/.test(file)).map((file) => read(file.replaceAll("\\", "/"))).join("\n");
/** t("…"), t(x ? "…" : "…"), and the lists of texts at the top of the components. */
const texts = new Set();
for (const [, call] of code.matchAll(/\bt\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g)) for (const [text] of call.matchAll(/"(?:[^"\\]|\\.)*"/g)) texts.add(JSON.parse(text));
for (const [, text] of code.matchAll(/\b(?:title|text|label|name|listing): ("(?:[^"\\]|\\.)*")/g)) texts.add(JSON.parse(text));

let problems = 0;
const report = (message) => { problems++; console.log(message); };
for (const language of ["en", "ar"]) {
  const translations = JSON.parse(read(`i18n/${language}.json`));
  for (const text of texts) if (!(text in translations) && /\p{L}{2}/u.test(text)) report(`${language}, not translated: ${text}`);
  for (const [text, translation] of Object.entries(translations)) {
    if (!code.includes(JSON.stringify(text))) report(`${language}, not used: ${text}`);
    const holes = (value) => [...new Set(value.match(/\{\w+\}/g))].sort().join();
    if (holes(text) !== holes(translation)) report(`${language}, other {values}: ${text}`);
  }
}
console.log(problems ? `${problems} to fix` : `${texts.size} texts, all translated`);
process.exitCode = problems ? 1 : 0;
