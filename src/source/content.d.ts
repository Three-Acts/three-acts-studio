declare module "virtual:source-content" {
  const content: {
    articles: import("@three-acts/sdk/cms").CmsRecord[];
    pages: import("./pages").Pages;
    titleTemplate: string;
    /** Whether this build lists its pages for Source. */
    list: boolean;
    staging: boolean;
    container?: string;
  };
  export default content;
}
