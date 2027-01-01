/* Straight quotes in a page's text become curly ones. Tags, attributes, scripts, styles,
   and code are left alone. The source keeps straight quotes, which are easier to type.
   Words a script writes later never pass through here, so those are typed curly. */
const PART =
  /<!--[\s\S]*?-->|<(script|style|pre|code|textarea)\b[\s\S]*?<\/\1>|<(?:"[^"]*"|'[^']*'|[^>"'])*>|[^<]+/g;

function curlText(text: string) {
  return text
    .replace(/&#39;|'/g, "’")
    .replace(/&quot;|&#34;/g, '"')
    .replace(/(^|[\s([])"(?=\S)/g, "$1“")
    .replaceAll('"', "”");
}

export function curlQuotes(html: string) {
  return html.replace(PART, (part) =>
    part.startsWith("<") ? part : curlText(part),
  );
}
