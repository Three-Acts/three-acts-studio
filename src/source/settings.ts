import type { CmsRecord } from "@three-acts/sdk/cms";
import { toSiteSettings } from "@three-acts/sdk/content";

/** What the website takes from Settings in Source. Its name and title template stay in the code. */
export type StudioSettings = {
  description: string;
  image: string;
  favicon: string;
  twitter: string;
  schema: Record<string, unknown>[];
  /** Only an explicit "off" hides the website. Without published settings it stays in search. */
  indexing: boolean;
  blockAiSearch: boolean;
  blockAiTraining: boolean;
  llms: boolean;
};

export function studioSettings(row: CmsRecord | undefined): StudioSettings {
  const settings = row && toSiteSettings(row);
  const off = (key: string) => row?.values[key] === true;
  return {
    description: settings?.defaultMetaDescription?.trim() ?? "",
    image: settings?.defaultOgImage?.src ?? "",
    favicon: settings?.favicon?.src ?? "",
    twitter: settings?.twitterHandle?.trim() ?? "",
    schema: (settings?.schemaMarkup ?? []).filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object" && !Array.isArray(item)),
    indexing: row?.values.allowIndexing !== false,
    blockAiSearch: off("blockAiSearch"),
    blockAiTraining: off("blockAiTraining"),
    llms: !off("hideLlmsTxt"),
  };
}
