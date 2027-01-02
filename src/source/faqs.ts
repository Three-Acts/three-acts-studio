import type { CmsRecord } from "@three-acts/sdk/cms";
import { aboutFaqs, contactFaqs, faqGroups, homeFaqs, servicesFaqs, type Faq } from "../data/faq.ts";
import { services } from "../data/services.ts";

export const slugOf = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Every place that shows questions, and the ones in the code. The values match "Shown on" in setup.json. */
const written: Record<string, readonly Faq[]> = {
  home: homeFaqs,
  about: aboutFaqs,
  services: servicesFaqs,
  contact: contactFaqs,
  ...Object.fromEntries(faqGroups.map(({ title, items }) => [`faq-${slugOf(title)}`, items])),
  ...Object.fromEntries(services.map(({ slug, faqs }) => [slug, faqs])),
};

/** The questions in the code, as the field values that Source stores. */
export function faqRows() {
  return Object.entries(written).flatMap(([place, items]) => items.map(({ q, a }, index) => ({
    slug: `${place}-${slugOf(q)}`.slice(0, 100).replace(/-$/, ""), title: q, answer: a, place, order: index + 1,
  })));
}

/** A place's questions from Source, or the ones in the code while Source has none for it. */
export function readFaqs(records: readonly Pick<CmsRecord, "values">[], place: string): readonly Faq[] {
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  const order = (value: unknown) => Number(value) || Infinity; // Source sends an empty number as 0.
  const found = records
    .filter(({ values }) => values.place === place && text(values.title) && text(values.answer))
    .sort((a, b) => order(a.values.order) < order(b.values.order) ? -1 : order(a.values.order) > order(b.values.order) ? 1 : 0)
    .map(({ values }) => ({ q: text(values.title), a: text(values.answer) }));
  return found.length ? found : written[place] ?? [];
}
