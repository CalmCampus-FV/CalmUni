// Makes a static English entry page (published/<id>/en/index.html, like /quivr/en/) from a page's
// index.html: lang="en", English <title> and meta (for link previews), every relative asset one
// folder up, and <meta name="cc-lang" content="en"> so the page opens in English without ?lang=en.
// Used by build-tuu.mjs and build-unil.mjs; test/tuu.test.mjs and test/unil.test.mjs check the result.
import tuuEn from "../tuu/strings.en.js";
import tuuNl from "../tuu/strings.nl.js";
import unilEn from "../unil/strings.en.js";
import unilFr from "../unil/strings.fr.js";

const attr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/**
 * @param {string} html  the default-language index.html
 * @param {{ lang: string, title: string, description: string, locale: string, altLocale: string,
 *           ogDescription?: string, imageAlt?: string, twitterDescription?: string, noscript?: string }} m
 */
export function entryPage(html, m) {
  let out = html
    .replace(/<html lang="[^"]*">/, `<html lang="${m.lang}">`)
    .replace(/<meta charset="utf-8">/i, `$&\n  <meta name="cc-lang" content="${m.lang}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${attr(m.title)}</title>`)
    .replace(/(\s(?:href|src)=")(?!https?:|data:|mailto:|tel:|#|\/)([^"]+)"/g, '$1../$2"');
  const meta = {
    'name="description"': m.description,
    'property="og:title"': m.title,
    'property="og:description"': m.ogDescription ?? m.description,
    'property="og:locale"': m.locale,
    'property="og:locale:alternate"': m.altLocale,
    'property="og:image:alt"': m.imageAlt,
    'name="twitter:title"': m.title,
    'name="twitter:description"': m.twitterDescription ?? m.description,
  };
  for (const [key, value] of Object.entries(meta)) {
    if (value === undefined) continue;
    out = out.replace(new RegExp(`(<meta ${key} content=")[^"]*"`), `$1${attr(value)}"`);
  }
  out = out.replace(/(<meta property="og:url" content="[^"]*\/)"/, "$1en/\"");
  if (m.noscript) out = out.replace(/(<noscript><p[^>]*>)[^<]*(<\/p><\/noscript>)/, `$1${attr(m.noscript)}$2`);
  return out;
}

/** /tuu/en/ from web/tuu/index.html. */
export const tuuEntry = (html) => entryPage(html, {
  lang: "en", title: tuuEn.meta.title, description: tuuEn.meta.description,
  locale: tuuEn.lang.locale, altLocale: tuuNl.lang.locale, noscript: tuuEn.meta.noscript,
});

/** /unil/en/ from web/unil/index.html. */
export const unilEntry = (html) => entryPage(html, {
  lang: unilEn.lang.html, title: unilEn.meta.title, description: unilEn.meta.description, ogDescription: unilEn.meta.ogDescription,
  imageAlt: unilEn.meta.imageAlt, twitterDescription: unilEn.meta.twitterDescription,
  locale: unilEn.lang.locale, altLocale: unilFr.lang.locale, noscript: unilEn.page.disclaimer,
});
