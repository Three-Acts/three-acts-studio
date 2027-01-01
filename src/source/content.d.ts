declare module "virtual:source-content" {
  const content: { articles: import("@three-acts/sdk/cms").CmsRecord[]; staging: boolean; container?: string };
  export default content;
}
