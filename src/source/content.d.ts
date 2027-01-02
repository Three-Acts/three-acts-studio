declare module "virtual:source-content" {
  const content: {
    pages: ReturnType<typeof import("./pages").pageSettings>;
    articles: import("@three-acts/sdk/cms").CmsRecord[];
    staging: boolean;
    container?: string;
  };
  export default content;
}
