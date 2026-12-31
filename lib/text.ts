import "server-only";
import sanitize from "sanitize-html";

const TAGS = ["p", "h2", "h3", "ul", "ol", "li", "strong", "b", "em", "i", "u", "s", "a", "blockquote", "figure", "figcaption", "img", "br", "hr"];

/** Cleans formatted text from the editor. Runs when text is saved and again when it is shown. */
export const clean = (html: string) =>
  sanitize(html ?? "", {
    allowedTags: TAGS,
    allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt", "loading"] },
    allowedSchemes: ["https", "http", "mailto", "tel"],
    allowProtocolRelative: false,
    exclusiveFilter: (f) => f.tag === "img" && !/^\/(img\/\w+\.webp|media\/[\w-]+)$/.test(f.attribs.src ?? ""),
    transformTags: {
      img: (tagName, a) => ({ tagName, attribs: { src: a.src ?? "", alt: a.alt ?? "", loading: "lazy" } }),
      a: (tagName, a) => ({
        tagName,
        attribs: { href: a.href ?? "", ...(/^http/.test(a.href ?? "") ? { target: "_blank", rel: "noopener" } : {}) },
      }),
    },
  });

/** Text without any formatting, for descriptions and counting words. */
export const plain = (html: string) =>
  sanitize((html ?? "").replace(/<\/(p|h\d|li|figcaption|blockquote)>|<br\s*\/?>/g, "$& "), {
    allowedTags: [],
    allowedAttributes: {},
    textFilter: (t) => t.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"'),
  })
    .replace(/\s+/g, " ")
    .trim();

export const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Cuts at a word so that search descriptions do not end mid-word. */
export const brief = (t: string, max = 155) => (t.length <= max ? t : `${t.slice(0, max).replace(/\s+\S*$/, "")}…`);

export const minutes = (html: string) => Math.max(1, Math.round(plain(html).split(/\s+/).length / 200));
