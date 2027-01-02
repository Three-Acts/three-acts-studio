import { parseImageValue } from "@three-acts/sdk/cms";
import { parseArticleBody } from "@three-acts/sdk/content";
import type { CmsRecord } from "@three-acts/sdk/cms";
import { articles as written } from "../data/blog.ts";
import type { ArticleCover } from "../data/blog.ts";
import { origin } from "./media.ts";
import media from "./media.json" with { type: "json" };

export type Article = {
  slug: string;
  title: string;
  /** Card line on /blog, intro under the article title and the page description. */
  summary: string;
  /** The cover in src/assets/blog, which has a version for phones and smaller cards. */
  cover: ArticleCover;
  /** The cover picture chosen in Source, when it isn't one of those. */
  picture?: string;
  published: string;
  /** When it last changed in Source. */
  modified?: string;
  readTime: string;
  intro: string;
  body: string;
  cta: { title: string; lead: string; label: string; service?: string };
};

/** The covers in src/assets/blog by their address in Source's Assets. */
const covers = new Map(Object.entries(media).flatMap(([path, asset]) => {
  const cover = /\/(pointers-and-shop|steps|door)-(?:wide|3x2)\./.exec(path)?.[1];
  return cover ? [[origin + asset, cover as ArticleCover]] : [];
}));
const pictureOf = (cover: ArticleCover) => [...covers].find(([url, name]) => name === cover && url.includes("-wide_"))![0];

/** The articles in the code, as the field values that Source stores. Also what is imported there first. */
export function articleRows() {
  return written.map(({ slug, title, summary, cover, published, intro, sections, cta }, index) => ({
    slug,
    title,
    summary,
    // The newest comes first, and these share a day.
    published: `${published}T${String(12 - index).padStart(2, "0")}:00:00Z`,
    intro,
    body: sections.map(({ title, paragraphs, checklist }) => [
      `## ${title}`, ...paragraphs, ...(checklist ? [checklist.map((item) => `- ${item}`).join("\n")] : []),
    ].join("\n\n")).join("\n\n"),
    picture: pictureOf(cover),
    ctaTitle: cta.title,
    ctaText: cta.lead,
    ctaButton: cta.label,
    ...(cta.service && { service: cta.service }),
  }));
}

/** At 200 words a minute. */
function readTime(text: string) {
  return `${Math.max(1, Math.round(text.replace(/\]\([^)]*\)/g, "").split(/\s+/).length / 200))} min read`;
}

function toArticle({ values, modifiedAt }: { values: Record<string, unknown>; modifiedAt?: string }): Article {
  const text = (key: string) => (typeof values[key] === "string" ? values[key].trim() : "");
  const [slug, intro, body] = [text("slug"), text("intro"), text("body")];
  const picture = parseImageValue(values.picture)?.src || undefined;
  const cover = picture ? covers.get(picture) : undefined;
  return {
    slug,
    title: text("title"),
    summary: text("summary"),
    cover: cover ?? written.find((article) => article.slug === slug)?.cover ?? "steps",
    picture: cover ? undefined : picture,
    published: text("published"),
    modified: modifiedAt,
    readTime: readTime(`${intro} ${body}`),
    intro,
    body,
    cta: { title: text("ctaTitle"), lead: text("ctaText"), label: text("ctaButton"), service: text("service") || undefined },
  };
}

/** Source's published articles, newest first. Until it has any, the ones in the code. */
export function readArticles(records: readonly (Pick<CmsRecord, "values"> & { modifiedAt?: string })[]): Article[] {
  const rows = records.length ? records : articleRows().map((values) => ({ values }));
  return rows.map(toArticle).sort((a, b) => Date.parse(b.published) - Date.parse(a.published));
}

type Block = ReturnType<typeof parseArticleBody>[number];

/** The body in sections, one for each `##` heading. */
export function articleSections(body: string) {
  const sections: { heading?: Extract<Block, { type: "h2" }>["children"]; blocks: Exclude<Block, { type: "h2" }>[] }[] = [];
  for (const block of parseArticleBody(body)) {
    if (block.type === "h2") sections.push({ heading: block.children, blocks: [] });
    else {
      if (!sections.length) sections.push({ blocks: [] });
      sections.at(-1)!.blocks.push(block);
    }
  }
  return sections;
}
