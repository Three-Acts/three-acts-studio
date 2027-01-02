import { articleRows } from "../src/source/articles.ts";
import { faqRows } from "../src/source/faqs.ts";
import { testimonialRows } from "../src/source/testimonials.ts";

// The content in the code, as rows for Source's import_items tool.
const collections: Record<string, () => unknown> = {
  "custom-articles": articleRows, "custom-faqs": faqRows, "custom-testimonials": testimonialRows,
};
const rows = collections[process.argv[2] ?? ""];
if (!rows) throw new Error(`Name a collection: ${Object.keys(collections).join(", ")}`);
console.log(JSON.stringify(rows(), null, 2));
