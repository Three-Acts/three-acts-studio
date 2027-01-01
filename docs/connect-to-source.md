# Connect this website to Three Acts Source

For an agent with the Three Acts Source MCP and access to the website's Vercel team. Do the steps in order.

This may have been started before. Check what each step asks for first, keep what is right and do only what is missing. Never create a second website, repository or production project. If a check fails, stop and report it instead of working around it.

1. **Website in Source.** Look for it with `list_workspaces` and `list_sites`. If it isn't there, call `create_site` in the workspace you were asked to use, with site `studio`, name `Three Acts Studio`, `existing: true`, siteUrl `https://www.threeacts.dev` and timeZone `Africa/Johannesburg`. If you weren't told which workspace, ask. Don't use `three-acts-studio` as the site: a storage bucket already has that name. If a website with another slug is there already, report it before you go on.
2. **Collection.** Read the schema with `read_site_schema`. Add what is missing from [setup.json](../src/source/setup.json) with `update_site_schema`.
3. **Vercel projects.** `three-acts-studio` should serve www.threeacts.dev. There must also be a `three-acts-studio-staging`, built from this repository's `main`, without a custom domain. Create it if it's missing. Each project needs exactly one vercel.app address.
4. **Settings.** In both projects, for Production, set `CONTENT_SOURCE=api`, `API_ORIGIN=https://api.threeacts.dev`, `PUBLIC_WORKSPACE` to the workspace's key and `PUBLIC_SITE=studio`. Keep all other settings. Redeploy production from the newest `main`. `https://www.threeacts.dev/three-acts-publication.json` must then name `<workspace key>/studio`.
5. **Connect.** Call `connect_site` with site `studio`, repository `three-acts-studio`, production `three-acts-studio` and staging `three-acts-studio-staging`. If the tool isn't listed, reconnect the MCP.
6. **Staging.** In the staging project, change `CONTENT_SOURCE` to `staging`.
7. **Articles.** Run `node scripts/source-articles.ts` after `pnpm install`. Import the rows that Source doesn't have yet into `custom-articles` with `import_items`, and queue them with `set_item_status`. Review the queue, publish to staging and check the blog there.
8. **Publish.** Publish to production. The articles on www.threeacts.dev/blog must look as they did before. Report the result in a few lines.
