declare module "virtual:source-content" {
  const content: { articles: import("@three-acts/sdk/cms").CmsRecord[]; staging: boolean };
  export default content;
}
