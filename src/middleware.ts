import { defineMiddleware } from "astro:middleware";
import { curlQuotes } from "./lib/curly";

/* Every link to another site opens in a new tab, the ones in Markdown too, and straight
   quotes in the text turn curly. The pages are static, so this runs once, at build time. */
const OUTSIDE =
  /<a\b(?![^>]*\btarget=)(?=[^>]*\bhref="https?:\/\/(?!(?:www\.)?johnthedev\.com\b))/g;

export const onRequest = defineMiddleware(async (_, next) => {
  const response = await next();
  if (!response.headers.get("content-type")?.includes("text/html")) {
    return response;
  }
  const html = await response.text();
  return new Response(
    curlQuotes(html.replace(OUTSIDE, '<a target="_blank" rel="noopener"')),
    response,
  );
});
