/**
 * Turns Figma's SVG exports of the illustrations into the ones the site inlines.
 *
 *   node scripts/illustrations.mjs <folder of exports> [name …]
 *
 * Export the component from Figma as SVG with "Include id attribute" on, named
 * after its key in src/components/illustrations/motion.mjs (stores.svg, …).
 * The script keeps the drawing only (the grid and its fades are CSS), wraps each
 * layer that moves in <g data-l="…"> and writes src/assets/illustrations/. The
 * export and the site's view share their middle, so the drawing is moved there.
 */
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { optimize } from "svgo";
import { illustrations, layerId } from "../src/components/illustrations/motion.mjs";

const [folder, ...only] = process.argv.slice(2);
if (!folder) throw new Error("Usage: node scripts/illustrations.mjs <folder of exports> [name …]");
const out = new URL("../src/assets/illustrations/", import.meta.url);

const find = (node, test) => {
  for (const child of node.children ?? []) {
    if (test(child)) return { node: child, parent: node };
    const found = find(child, test);
    if (found) return found;
  }
};
const group = (attributes, children) => ({ type: "element", name: "g", attributes, children });

/** Lifts the clip from every frame around a moving layer. */
const open = (node) => {
  const moves = (node.children ?? []).map((child) => open(child) || !!child.attributes?.["data-l"]).some(Boolean);
  if (moves) delete node.attributes?.["clip-path"];
  return moves;
};

/** Keeps the defs and the drawing, and marks the layers that move. */
const extract = (art, { root, view, layers, extra, front }) => ({
  name: "extract",
  fn: () => ({
    root: {
      exit: (tree) => {
        const svg = tree.children.find((node) => node.name === "svg");
        const drawing = find(svg, (node) => node.attributes?.id?.startsWith(root))?.node;
        if (!drawing) throw new Error(`${art}: no layer named “${root}”`);
        for (const [after] of extra ?? []) if (!after) drawing.children.push(drawing.children.shift());
        for (const [name, { rest }] of Object.entries(layers)) {
          const layer = find(drawing, (node) => (node.attributes?.["data-extra"] ?? node.attributes?.id) === name);
          if (!layer) throw new Error(`${art}: no layer named “${name}”`);
          const { node, parent } = layer;
          if (node.attributes["data-extra"]) {
            delete node.attributes["data-extra"];
          }
          if (rest !== undefined) delete node.attributes.opacity;
          parent.children.splice(parent.children.indexOf(node), 1, group({ "data-l": layerId(name) }, [node]));
        }
        for (const name of front ?? []) {
          const { node, parent } = find(drawing, (child) => child.attributes?.["data-l"] === layerId(name));
          parent.children.push(...parent.children.splice(parent.children.indexOf(node), 1));
        }
        // A frame that cuts off its content would cut a layer off while it moves.
        open(drawing);
        // The middle of the export (13:10, any size) goes to the middle of the view.
        const [, , w, h] = svg.attributes.viewBox.split(" ").map(Number);
        const x = +(view[0] + view[2] / 2 - w / 2).toFixed(2);
        const y = +(view[1] + view[3] / 2 - h / 2).toFixed(2);
        if (x || y) drawing.attributes.transform = `translate(${x} ${y}) ${drawing.attributes.transform ?? ""}`.trim();
        svg.children = [...svg.children.filter((node) => node.name === "defs"), drawing];
        svg.attributes = { xmlns: "http://www.w3.org/2000/svg", viewBox: view.join(" "), fill: "none" };
      },
    },
  }),
});

/** Drops groups that carry nothing once their layer names are gone. */
const unwrap = {
  name: "unwrap",
  fn: () => ({
    element: {
      exit: (node, parent) => {
        if (node.name !== "g" || Object.keys(node.attributes).length) return;
        parent.children.splice(parent.children.indexOf(node), 1, ...node.children);
      },
    },
  }),
};

for (const [art, spec] of Object.entries(illustrations)) {
  if (only.length && !only.includes(art)) continue;
  let source = await readFile(join(folder, `${art}.svg`), "utf8");
  // Parts that were visible while exporting are already in the file.
  const extra = (spec.extra ?? []).filter(([, markup]) => !source.includes(`id="${/data-extra="([^"]+)"/.exec(markup)[1]}"`));
  // Top parts go in first and are moved to the end once parsed, so they keep their order.
  const top = extra.filter(([after]) => !after).map(([, markup]) => markup);
  source = source.replace(`<g id="${spec.root}">`, (open) => open + top.join(""));
  for (const [after, markup] of extra) {
    if (after) source = source.replace(new RegExp(`<path id="${after}"[^>]*/>`), (path) => path + markup);
  }
  const { data } = optimize(source, {
    floatPrecision: 2,
    plugins: [
      extract(art, { ...spec, extra }),
      "removeUselessDefs",
      { name: "cleanupIds", params: { minify: true } },
      { name: "prefixIds", params: { prefix: art, prefixClassNames: false } },
      "convertColors",
      "convertPathData",
      unwrap,
    ],
  });
  await writeFile(new URL(`${art}.svg`, out), `${data}\n`);
  console.log(`${art}: ${(data.length / 1024).toFixed(1)} KB`);
}
