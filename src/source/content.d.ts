declare module "virtual:source-content" {
  const content: {
    pages: ReturnType<typeof import("./pages").pageSettings>;
    articles: import("@three-acts/sdk/cms").CmsRecord[];
    faqs: import("@three-acts/sdk/cms").CmsRecord[];
    testimonials: import("@three-acts/sdk/cms").CmsRecord[];
    settings: import("./settings").StudioSettings;
    staging: boolean;
    container?: string;
  };
  export default content;
}
