import type { ImageMetadata } from "astro";
import { parseImageValue, type CmsRecord } from "@three-acts/sdk/cms";
import { testimonial as written } from "../data/testimonial.ts";

/** The quote in the code, as the field values that Source stores. */
export const testimonialRows = () => [{ slug: written.slug, title: written.name, company: written.role, quote: written.text, order: 1 }];

/**
 * The first quote in Source, or the one named by `slug`. The quote in the code stands in while Source has none.
 * `logo` is the page's own drawing of the Designing Minds logo, used until a logo is uploaded for that client.
 */
export function readQuote(records: readonly Pick<CmsRecord, "values">[], logo: ImageMetadata, slug?: string) {
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  const rows = (records.length ? records.map(({ values }) => values) : testimonialRows())
    .filter((row: Record<string, unknown>) => text(row.title) && text(row.quote));
  const order = (row: Record<string, unknown>) => Number(row.order) || Number.MAX_SAFE_INTEGER;
  const [first] = rows.filter((row) => !slug || row.slug === slug).sort((a, b) => order(a) - order(b));
  const row: Record<string, unknown> = first ?? testimonialRows()[0]!;
  const image = parseImageValue(row.logo)?.src || (row.slug === written.slug ? logo : undefined);
  return { text: text(row.quote), name: text(row.title), role: text(row.company), ...(image && { avatar: { image, alt: "" } }) };
}
